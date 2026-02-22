// main.cjs
const { app, BrowserWindow, ipcMain } = require('electron');
const serveLib = require('electron-serve');
const serve = serveLib.default || serveLib;
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');
const http = require('http');
const ffmpeg = require('fluent-ffmpeg');

// ---------------------------------------------------------------------------
// FFmpeg binary path — reads from FFMPEG_PATH env var or falls back to system
// ---------------------------------------------------------------------------
const FFMPEG_PATH = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE_PATH = process.env.FFPROBE_PATH || 'ffprobe';
ffmpeg.setFfmpegPath(FFMPEG_PATH);
ffmpeg.setFfprobePath(FFPROBE_PATH);

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
const appServe = app.isPackaged ? serve({ directory: 'out' }) : null;

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.setMenu(null);

  if (app.isPackaged) {
    appServe(win).then(() => {
      win.loadURL('app://-');
    });
  } else {
    win.loadURL('http://localhost:3001');
    win.webContents.openDevTools();
    win.webContents.on('did-fail-load', () => {
      win.loadURL('http://localhost:3001');
    });
  }
};

app.on('ready', () => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ---------------------------------------------------------------------------
// UI control handlers
// ---------------------------------------------------------------------------
ipcMain.on('app:close', () => {
  app.quit();
});

ipcMain.on('app:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.minimize();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Download a URL (http or https) to a local file path.
 */
function downloadToFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(destPath);

    proto.get(url, (res) => {
      if (res.statusCode !== 200) {
        file.close();
        fs.unlink(destPath, () => {});
        return reject(new Error(`Download failed: HTTP ${res.statusCode} for ${url}`));
      }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
      file.on('error', (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }).on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

/**
 * Use fluent-ffmpeg to concatenate video clips and mix in an audio track.
 * Returns the output file path.
 */
function concatClipsWithAudio(clipPaths, audioPath, outputPath, onProgress) {
  return new Promise((resolve, reject) => {
    if (clipPaths.length === 1) {
      // Single clip — just remux with audio
      ffmpeg(clipPaths[0])
        .input(audioPath)
        .outputOptions([
          '-c:v copy',
          '-c:a aac',
          '-shortest',
          '-map 0:v:0',
          '-map 1:a:0',
        ])
        .output(outputPath)
        .on('progress', (p) => {
          if (onProgress && p.percent != null) {
            onProgress({ message: `Encoding... ${Math.round(p.percent)}%`, percent: Math.round(p.percent) });
          }
        })
        .on('end', () => resolve(outputPath))
        .on('error', reject)
        .run();
      return;
    }

    // Multiple clips — write concat list file then filter_complex
    const listPath = outputPath + '.txt';
    const listContent = clipPaths.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n');
    fs.writeFileSync(listPath, listContent);

    ffmpeg()
      .input(listPath)
      .inputOptions(['-f concat', '-safe 0'])
      .input(audioPath)
      .outputOptions([
        '-c:v copy',
        '-c:a aac',
        '-shortest',
        '-map 0:v:0',
        '-map 1:a:0',
      ])
      .output(outputPath)
      .on('progress', (p) => {
        if (onProgress && p.percent != null) {
          onProgress({ message: `Encoding... ${Math.round(p.percent)}%`, percent: Math.round(p.percent) });
        }
      })
      .on('end', () => {
        fs.unlink(listPath, () => {});
        resolve(outputPath);
      })
      .on('error', (err) => {
        fs.unlink(listPath, () => {});
        reject(err);
      })
      .run();
  });
}

/**
 * Recursively delete a directory.
 */
function removeDir(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch (_) {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// FFmpeg IPC: ffmpeg:combine-clips
// ---------------------------------------------------------------------------
ipcMain.handle('ffmpeg:combine-clips', async (event, { clipUrls, audioUrl, jobId, variationIndex }) => {
  const tmpDir = path.join(os.tmpdir(), `ffmpeg-${jobId}-${variationIndex}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  try {
    event.sender.send('ffmpeg:progress', { message: 'Downloading clips...', percent: 0 });

    // Download all clips
    const clipPaths = [];
    for (let i = 0; i < clipUrls.length; i++) {
      const ext = path.extname(new URL(clipUrls[i]).pathname) || '.mp4';
      const destPath = path.join(tmpDir, `clip_${i}${ext}`);
      await downloadToFile(clipUrls[i], destPath);
      clipPaths.push(destPath);

      const pct = Math.round(((i + 1) / (clipUrls.length + 1)) * 40);
      event.sender.send('ffmpeg:progress', { message: `Downloaded clip ${i + 1}/${clipUrls.length}`, percent: pct });
    }

    // Download audio
    event.sender.send('ffmpeg:progress', { message: 'Downloading audio...', percent: 45 });
    const audioExt = path.extname(new URL(audioUrl).pathname) || '.mp3';
    const audioPath = path.join(tmpDir, `audio${audioExt}`);
    await downloadToFile(audioUrl, audioPath);

    event.sender.send('ffmpeg:progress', { message: 'Combining with FFmpeg...', percent: 50 });

    // Combine
    const outputPath = path.join(tmpDir, `output_${jobId}_${variationIndex}.mp4`);
    await concatClipsWithAudio(clipPaths, audioPath, outputPath, (p) => {
      // Map encoding progress 50–95%
      const mapped = 50 + Math.round((p.percent || 0) * 0.45);
      event.sender.send('ffmpeg:progress', { message: p.message, percent: mapped });
    });

    event.sender.send('ffmpeg:progress', { message: 'Reading output...', percent: 96 });

    // Read output to buffer — slice to own ArrayBuffer so IPC serializes correctly
    const rawBuffer = fs.readFileSync(outputPath);
    const ownBuffer = rawBuffer.buffer.slice(
      rawBuffer.byteOffset,
      rawBuffer.byteOffset + rawBuffer.byteLength
    );
    const filename = `video_${jobId}_${variationIndex}.mp4`;

    event.sender.send('ffmpeg:progress', { message: 'Done', percent: 100 });

    return { success: true, buffer: ownBuffer, filename };
  } catch (err) {
    console.error('[ffmpeg:combine-clips] Error:', err);
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  } finally {
    removeDir(tmpDir);
  }
});

// ---------------------------------------------------------------------------
// FFmpeg IPC: ffmpeg:cleanup
// ---------------------------------------------------------------------------
ipcMain.on('ffmpeg:cleanup', (_event, { jobId }) => {
  // Remove any leftover temp dirs for this jobId
  const tmpBase = os.tmpdir();
  try {
    const entries = fs.readdirSync(tmpBase);
    for (const entry of entries) {
      if (entry.startsWith(`ffmpeg-${jobId}`)) {
        removeDir(path.join(tmpBase, entry));
      }
    }
  } catch (_) {
    // ignore
  }
});

// ---------------------------------------------------------------------------
// file:download handler
// ---------------------------------------------------------------------------
ipcMain.handle('file:download', async (_event, { url, filename }) => {
  try {
    const downloadsDir = app.getPath('downloads');
    const destPath = path.join(downloadsDir, filename);
    await downloadToFile(url, destPath);
    return { success: true, filePath: destPath };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
});
