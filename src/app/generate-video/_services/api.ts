// =============================================================================
// GENERATE VIDEO API SERVICE
// =============================================================================

import {
  UploadApiResponse,
  AnalyzeRequest,
  AnalyzeApiResponse,
  GenerateVideoRequest,
  GenerateVideoApiResponse
} from "../_types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

// ============================================================================
// HELPER: Upload Images
// ============================================================================
const uploadFiles = async (files: File[]): Promise<string[]> => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await fetch(`${API_BASE_URL}/api/v1/generate/upload`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `HTTP error! status: ${response.status}`;

    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.message || errorMessage;
    } catch {
      errorMessage = errorText || errorMessage;
    }

    throw new Error(errorMessage);
  }

  const body: UploadApiResponse = await response.json();

  if (body.data && body.data.imageUrls) {
    return body.data.imageUrls;
  }

  throw new Error("Gagal mendapatkan URL gambar");
};

// ============================================================================
// HELPER: Analyze Image
// ============================================================================
const analyzeImageData = async (payload: AnalyzeRequest) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/generate/text`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      promptCount: 4,
      ...payload
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `HTTP error! status: ${response.status}`;

    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.message || errorMessage;
    } catch {
      errorMessage = errorText || errorMessage;
    }

    throw new Error(errorMessage);
  }

  const body: AnalyzeApiResponse = await response.json();
  return body.data;
};

// ============================================================================
// HELPER: Generate Video
// ============================================================================
const generateVideoData = async (payload: GenerateVideoRequest) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 900000); // 15 menit

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/generate/video`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `HTTP error! status: ${response.status}`;

      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      throw new Error(errorMessage);
    }

    const body: GenerateVideoApiResponse = await response.json();
    return body.data;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout setelah 15 menit');
    }
    throw error;
  }
};

// ============================================================================
// HELPER: Upload Finished Video (after local FFmpeg processing)
// ============================================================================
const uploadFinishedVideo = async (
  videoBuffer: ArrayBuffer,
  filename: string,
  jobId: string,
  metadata?: { productName?: string; variationIndex?: number }
): Promise<string> => {
  const blob = new Blob([videoBuffer], { type: 'video/mp4' });

  const formData = new FormData();
  formData.append('video', blob, filename);
  formData.append('jobId', jobId);
  if (metadata?.productName) formData.append('productName', metadata.productName);
  if (metadata?.variationIndex !== undefined) {
    formData.append('variationIndex', metadata.variationIndex.toString());
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/generate/upload-video`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `Upload failed: HTTP ${response.status}`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.message || errorMessage;
    } catch { /* ignore */ }
    throw new Error(errorMessage);
  }

  const body = await response.json();
  return body.data?.url || body.data?.videoUrl;
};

// ============================================================================
// EXPORT: API Service
// ============================================================================
export const generateApiService = {
  uploadImages: uploadFiles,
  analyzeImage: analyzeImageData,
  generateVideo: generateVideoData,
  uploadFinishedVideo,

  getProgressUrl: (jobId: string) => {
    return `${API_BASE_URL}/api/v1/generate/progress/${jobId}`;
  }
};
