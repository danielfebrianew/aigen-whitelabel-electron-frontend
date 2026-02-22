"use client"

import { useState, useEffect } from "react"
import { Upload, FileVideo, FileAudio, X, Loader2, Sparkles, CloudUpload } from "lucide-react"
import toast, { Toaster } from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { C } from "@/lib/colors"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export default function VideoMixerPage() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const [loading, setLoading] = useState(false)
  const [videoFiles, setVideoFiles] = useState<File[]>([])
  const [audioFile, setAudioFile] = useState<File | null>(null)

  const [variations, setVariations] = useState<number>(1)
  const [s3Urls, setS3Urls] = useState<string[]>([])

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      const totalFiles = videoFiles.length + newFiles.length

      if (totalFiles > 6) {
        toast.error("Maksimal hanya boleh 6 video!")
        return
      }

      const validVideos = newFiles.filter(file => file.type.startsWith("video/"))
      if (validVideos.length !== newFiles.length) {
        toast.error("Beberapa file bukan video")
      }

      setVideoFiles((prev) => [...prev, ...validVideos])
    }
  }

  const removeVideo = (index: number) => {
    setVideoFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0])
    }
  }

  const extractThumbnail = (file: File): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => { URL.revokeObjectURL(src); resolve(null) }, 5000)
      const video = document.createElement('video')
      video.muted = true
      video.playsInline = true
      const src = URL.createObjectURL(file)
      video.src = src

      const capture = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = 320
          canvas.height = 180
          const ctx = canvas.getContext('2d')
          if (!ctx) { clearTimeout(timeout); URL.revokeObjectURL(src); resolve(null); return }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          canvas.toBlob((blob) => {
            clearTimeout(timeout)
            URL.revokeObjectURL(src)
            resolve(blob)
          }, 'image/jpeg', 0.8)
        } catch {
          clearTimeout(timeout)
          URL.revokeObjectURL(src)
          resolve(null)
        }
      }

      video.addEventListener('loadeddata', () => { video.currentTime = 0 })
      video.addEventListener('seeked', capture, { once: true })
      video.addEventListener('error', () => { clearTimeout(timeout); URL.revokeObjectURL(src); resolve(null) })
      video.load()
    })
  }

  const handleSubmit = async () => {
    if (videoFiles.length < 2) {
      toast.error("Minimal harus upload 2 video!")
      return
    }
    if (!audioFile) {
      toast.error("Wajib upload 1 file audio!")
      return
    }

    setLoading(true)
    setS3Urls([])
    const loadingToast = toast.loading(`Sedang memproses stitching ${variations} variasi...`)

    try {
      const formData = new FormData()
      const jobId = `mixer-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      formData.append("jobId", jobId)
      formData.append("variations", variations.toString())

      videoFiles.forEach((file) => {
        formData.append("clips", file)
      })

      formData.append("audio", audioFile)

      const thumbnailBlob = await extractThumbnail(videoFiles[0])
      if (thumbnailBlob) {
        formData.append("thumbnail", thumbnailBlob, "thumbnail.jpg")
      }

      const response = await fetch(`${API_BASE_URL}/api/v1/video-mixer`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        const errorText = await response.text()
        let errorMessage = `HTTP error! status: ${response.status}`

        try {
          const errorJson = JSON.parse(errorText)
          errorMessage = errorJson.message || errorMessage
        } catch {
          errorMessage = errorText || errorMessage
        }

        throw new Error(errorMessage)
      }

      const data = await response.json()

      if (data.success || data.data) {
        const urls: string[] = data.variations || data.data?.variations || []
        setS3Urls(urls)

        toast.dismiss(loadingToast)
        toast.success(`Berhasil! ${urls.length} variasi video selesai dan terupload ke S3.`, { duration: 4000 })
      } else {
        throw new Error("Response tidak sesuai format yang diharapkan")
      }

    } catch (error: any) {
      console.error(error)
      toast.dismiss(loadingToast)

      let errorMessage = "Terjadi kesalahan koneksi ke server."

      if (error instanceof Error) {
        errorMessage = error.message

        if (error.message.includes("400")) {
          errorMessage = "Data tidak valid. Periksa input Anda."
        } else if (error.message.includes("413")) {
          errorMessage = "File terlalu besar. Kurangi ukuran video."
        } else if (error.message.includes("500")) {
          errorMessage = "Server error saat memproses video."
        } else if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
          errorMessage = "Tidak dapat terhubung ke server. Periksa koneksi internet."
        }
      }

      toast.error(`Gagal: ${errorMessage}`, { duration: 5000 })
    } finally {
      setLoading(false)
    }
  }

  if (!isMounted) {
    return null
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Toaster position="top-center" />

      {/* Header */}
      <div className="text-center space-y-2">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-3"
          style={{ backgroundColor: C.mint, color: C.medium }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered
        </div>
        <h1
          className="text-4xl font-extrabold tracking-tight"
          style={{ color: C.mint }}
        >
          Video Mixer
        </h1>
        <p style={{ color: C.sage }}>
          Upload klip video & audio. Hasil akan diupload ke S3 dan muncul di Gallery.
        </p>
      </div>

      <Card
        className="shadow-lg border rounded-2xl"
        style={{ borderColor: `${C.medium}88`, backgroundColor: C.forest }}
      >
        <CardContent className="space-y-6 pt-6">

          {/* --- INPUT VIDEOS --- */}
          <div className="space-y-2">
            <Label style={{ color: C.sage }}>1. Upload Video Clips (Min 2, Max 6)</Label>
            <div
              className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition cursor-pointer relative group"
              style={{ borderColor: `${C.sage}66`, backgroundColor: `${C.deepest}88` }}
            >
              <Input
                type="file"
                multiple
                accept="video/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                onChange={handleVideoChange}
                disabled={loading}
              />
              <div
                className="p-3 rounded-2xl mb-3 group-hover:scale-110 transition-transform shadow-sm"
                style={{ backgroundColor: C.medium }}
              >
                <Upload className="h-6 w-6" style={{ color: C.mint }} />
              </div>
              <p className="text-sm font-medium" style={{ color: C.mint }}>Klik untuk upload video</p>
              <p className="text-xs mt-1" style={{ color: C.sage }}>{videoFiles.length} / 6 file terpilih</p>
            </div>

            {/* List Video */}
            {videoFiles.length > 0 && (
              <div className="grid grid-cols-1 gap-2 mt-4">
                {videoFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl border text-sm"
                    style={{ backgroundColor: C.deepest, borderColor: `${C.medium}66` }}
                  >
                    <div className="flex items-center truncate gap-3">
                      <div className="p-1 rounded-lg" style={{ backgroundColor: `${C.medium}66` }}>
                        <FileVideo className="h-4 w-4" style={{ color: C.sage }} />
                      </div>
                      <span className="truncate max-w-[200px] font-medium" style={{ color: C.mint }}>
                        {file.name}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 cursor-pointer"
                      style={{ color: C.sage }}
                      onClick={() => removeVideo(idx)}
                      disabled={loading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* --- INPUT AUDIO --- */}
            <div className="space-y-2">
              <Label style={{ color: C.sage }}>2. Background Audio</Label>
              <Input
                type="file"
                accept="audio/*"
                onChange={handleAudioChange}
                disabled={loading}
                className="rounded-xl file:text-white file:bg-transparent file:border-0 file:font-medium file:cursor-pointer file:mr-4"
                style={{ backgroundColor: C.deepest, borderColor: `${C.medium}66`, color: C.mint }}
              />
              {audioFile && (
                <div
                  className="flex items-center p-2 rounded-xl text-sm border mt-1"
                  style={{ backgroundColor: C.deepest, borderColor: `${C.medium}66`, color: C.sage }}
                >
                  <FileAudio className="h-4 w-4 mr-2" />
                  <span className="truncate">{audioFile.name}</span>
                </div>
              )}
            </div>

            {/* --- INPUT VARIATIONS --- */}
            <div className="space-y-2">
              <Label style={{ color: C.sage }}>3. Jumlah Variasi</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={variations}
                onChange={(e) => setVariations(parseInt(e.target.value) || 1)}
                disabled={loading}
                className="rounded-xl"
                style={{ backgroundColor: C.deepest, borderColor: `${C.medium}66`, color: C.mint }}
              />
            </div>
          </div>

          {/* --- SUBMIT BUTTON --- */}
          <Button
            // Ubah rounded-xl jadi rounded-full, tambah py-6 dan text-lg agar lebih tebal
            className="w-full text-white mt-4 font-bold rounded-full cursor-pointer transition-all hover:brightness-110 py-6 text-lg"
            size="lg"
            onClick={handleSubmit}
            disabled={loading || videoFiles.length < 2 || !audioFile}
            // Kamu bisa ganti hex code ini dengan variabel C.xxx milikmu jika ada yang warnanya persis
            style={{ backgroundColor: "#224A3D" }} 
          >
            {loading ? (
              <>
                <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                Sedang Memproses...
              </>
            ) : (
              <>
                Mulai Mixing
              </>
            )}
          </Button>

          {/* --- RESULTS AREA (S3 URLs) --- */}
          {s3Urls.length > 0 && (
            <div
              className="mt-8 p-4 border rounded-2xl animate-in fade-in slide-in-from-bottom-4 space-y-4"
              style={{ backgroundColor: C.deepest, borderColor: `${C.medium}66` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <CloudUpload className="h-5 w-5" style={{ color: C.sage }} />
                <h3 className="font-semibold" style={{ color: C.mint }}>
                  Hasil Upload S3 ({s3Urls.length} variasi):
                </h3>
              </div>
              <ul className="space-y-1">
                {s3Urls.map((url, i) => (
                  <li
                    key={i}
                    className="text-xs font-mono p-2 rounded-xl border break-all"
                    style={{ backgroundColor: C.dark, borderColor: `${C.medium}44`, color: C.sage }}
                  >
                    {url}
                  </li>
                ))}
              </ul>
              <p className="text-xs mt-2" style={{ color: C.sage }}>
                Video sudah tersimpan di S3 dan dapat dilihat di halaman Gallery.
              </p>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  )
}
