// preload.cjs
const { contextBridge, ipcRenderer } = require('electron');

// ---------------------------------------------------------------------------
// window.electron — existing general-purpose bridge
// ---------------------------------------------------------------------------
contextBridge.exposeInMainWorld('electron', {
  send: (channel, data) => {
    const validChannels = ['app:minimize', 'app:maximize', 'app:close', 'auth:login'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },

  on: (channel, func) => {
    const validChannels = ['app:update-available', 'download:progress'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => func(...args));
    }
  },

  invoke: (channel, data) => {
    const validChannels = ['db:get-users', 'file:save', 'auth:check'];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  },
});

// ---------------------------------------------------------------------------
// window.electronAPI — typed API for generate-video FFmpeg pipeline
// ---------------------------------------------------------------------------
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Download clip + audio URLs, combine with FFmpeg, return ArrayBuffer.
   */
  ffmpegCombineClips: (params) => {
    return ipcRenderer.invoke('ffmpeg:combine-clips', params);
  },

  /**
   * Subscribe to FFmpeg progress events. Returns a cleanup function.
   */
  onFfmpegProgress: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('ffmpeg:progress', handler);
    return () => ipcRenderer.removeListener('ffmpeg:progress', handler);
  },

  /**
   * Signal main process to clean up temp files for a jobId.
   */
  ffmpegCleanup: (params) => {
    ipcRenderer.send('ffmpeg:cleanup', params);
  },

  /**
   * Download a remote file to the user's Downloads folder.
   */
  downloadFile: (url, filename) => {
    return ipcRenderer.invoke('file:download', { url, filename });
  },
});
