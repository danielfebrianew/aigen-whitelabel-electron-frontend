// =============================================================================
// STEP 4: RESULTS VIEW
// =============================================================================

"use client";

import { useSelector } from "react-redux";
import { CheckCircle, ArrowDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import type { VideoGeneratorState } from "../_types";

const COLORS = {
  deepest: "#051F20",
  dark: "#0B2B26",
  forest: "#163832",
  medium: "#235347",
  sage: "#8EB69B",
  mint: "#DAF1DE",
  white: "#FFFFFF",
} as const;

export function StepResults() {
  const { results } = useSelector(
    (state: { videoGenerator: VideoGeneratorState }) => state.videoGenerator
  );

  const handleCreateNew = () => {
    window.location.reload();
  };

  const handleDownload = async (url: string, idx: number) => {
    const filename = `video-variation-${idx + 1}.mp4`;

    if (window.electronAPI?.downloadFile) {
      const result = await window.electronAPI.downloadFile(url, filename);
      if (result.success) {
        toast.success(`Tersimpan di ${result.filePath}`);
      } else if (result.error) {
        toast.error(`Gagal menyimpan: ${result.error}`);
      }
      return;
    }

    // Browser fallback
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Download dimulai!");
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-10 duration-500">
      {/* Success Header */}
      <div
        className="flex justify-between items-center p-4 rounded-2xl shadow-sm border"
        style={{
          backgroundColor: COLORS.forest,
          borderColor: `${COLORS.sage}22`,
        }}
      >
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: COLORS.mint }}>
            <CheckCircle style={{ color: COLORS.sage }} /> Selesai!
          </h2>
          <p className="text-sm" style={{ color: COLORS.sage }}>
            Berhasil membuat {results.length} variasi video.
          </p>
        </div>
        <Button
          onClick={handleCreateNew}
          className="rounded-xl cursor-pointer hover:brightness-110"
          style={{ backgroundColor: COLORS.medium, color: COLORS.white }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Buat Baru
        </Button>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {results.map((url: string, idx: number) => (
          <div
            key={idx}
            className="rounded-2xl overflow-hidden aspect-9/16 shadow-lg group relative border"
            style={{
              backgroundColor: COLORS.deepest,
              borderColor: `${COLORS.sage}22`,
            }}
          >
            <video src={url} controls className="w-full h-full object-cover" />

            {/* Download Button (hover) */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleDownload(url, idx)}
                className="p-2 rounded-full block backdrop-blur-sm transition-all hover:scale-110"
                style={{
                  backgroundColor: `${COLORS.medium}cc`,
                  color: COLORS.mint,
                }}
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>

            {/* Variation Label */}
            <div
              className="absolute bottom-2 left-2 text-xs px-2 py-1 rounded-full backdrop-blur-sm"
              style={{
                backgroundColor: `${COLORS.deepest}cc`,
                color: COLORS.mint,
              }}
            >
              Var #{idx + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
