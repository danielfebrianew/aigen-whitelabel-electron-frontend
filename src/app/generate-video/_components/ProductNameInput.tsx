// =============================================================================
// PRODUCT NAME INPUT COMPONENT
// =============================================================================

"use client";

import { useDispatch, useSelector } from "react-redux";
import { Input } from "@/components/ui/input";
import { setProductName } from "@/store/videoGeneratorSlice";
import type { VideoGeneratorState } from "../_types";
import { Sparkles } from "lucide-react";

const COLORS = {
  deepest: "#051F20",
  dark: "#0B2B26",
  forest: "#163832",
  medium: "#235347",
  sage: "#8EB69B",
  mint: "#DAF1DE",
  white: "#FFFFFF",
} as const;

export function ProductNameInput() {
  const dispatch = useDispatch();
  const { productName, loading, step } = useSelector(
    (state: { videoGenerator: VideoGeneratorState }) => state.videoGenerator
  );

  return (
    <div className="max-w-xl mx-auto mb-10 text-center space-y-6">
      <div className="space-y-2">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-3"
          style={{
            backgroundColor: `${COLORS.medium}`,
            color: COLORS.mint,
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered
        </div>
        <h1
          className="text-4xl font-extrabold tracking-tight"
          style={{ color: COLORS.mint }}
        >
          Video Generator
        </h1>
        <p className="text-base" style={{ color: COLORS.sage }}>
          Upload foto produk, crop 9:16, biarkan AI bekerja.
        </p>
      </div>

      <div
        className="p-4 rounded-2xl border flex flex-col gap-2.5 text-left transition-all duration-200"
        style={{
          backgroundColor: COLORS.forest,
          borderColor: `${COLORS.sage}33`,
          boxShadow: `0 4px 24px ${COLORS.deepest}66`,
        }}
      >
        <label
          className="text-sm font-semibold ml-1 flex items-center gap-1"
          style={{ color: COLORS.sage }}
        >
          Nama Produk / Brand{" "}
          <span style={{ color: "#ef4444" }}>*</span>
        </label>
        <Input
          type="text"
          placeholder="Contoh: Sepatu Lari Nike Zoom Air"
          value={productName}
          onChange={(e) => dispatch(setProductName(e.target.value))}
          disabled={loading || step > 1}
          className="h-11 rounded-xl text-sm transition-all duration-200"
          style={{
            backgroundColor: COLORS.deepest,
            borderColor: `${COLORS.sage}33`,
            color: COLORS.mint,
          }}
        />
      </div>
    </div>
  );
}
