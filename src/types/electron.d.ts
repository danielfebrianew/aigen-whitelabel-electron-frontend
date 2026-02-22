interface ElectronAPI {
  downloadFile: (url: string, filename: string) => Promise<{
    success: boolean;
    filePath?: string;
    error?: string;
  }>;
  ffmpegCombineClips: (params: {
    clipUrls: string[];
    audioUrl: string;
    jobId: string;
    variationIndex: number;
  }) => Promise<{
    success: boolean;
    buffer?: ArrayBuffer;
    filename?: string;
    error?: string;
  }>;
  onFfmpegProgress: (callback: (data: {
    message?: string;
    percent?: number;
  }) => void) => () => void;
  ffmpegCleanup: (params: { jobId: string }) => void;
}

interface Window {
  electronAPI?: ElectronAPI;
}
