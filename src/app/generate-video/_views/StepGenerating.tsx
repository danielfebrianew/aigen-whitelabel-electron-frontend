// =============================================================================
// STEP 3: GENERATING VIEW (Loading with Progress)
// =============================================================================

"use client";

import { useSelector } from "react-redux";
import { Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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

export function StepGenerating() {
  const { loadingMsg, progressValue, voiceGender, targetCount } = useSelector(
    (state: { videoGenerator: VideoGeneratorState }) => state.videoGenerator
  );

  return (
    <Card
      className="py-20 animate-in fade-in duration-500 border-none shadow-none bg-transparent"
    >
      <CardContent className="flex flex-col items-center justify-center space-y-8">
        {/* Animated Spinner */}
        <div className="relative">
          <div
            className="absolute inset-0 rounded-full animate-ping opacity-40"
            style={{ backgroundColor: COLORS.medium }}
          />
          <div
            className="relative p-6 rounded-full shadow-lg border"
            style={{
              backgroundColor: COLORS.forest,
              borderColor: `${COLORS.sage}33`,
            }}
          >
            <Loader2 className="h-12 w-12 animate-spin" style={{ color: COLORS.sage }} />
          </div>
        </div>

        {/* Status Text */}
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-bold" style={{ color: COLORS.mint }}>
            Generating Video...
          </h3>
          <p style={{ color: COLORS.sage }}>{loadingMsg || "Processing..."}</p>
          <p
            className="text-xs font-medium px-3 py-1 rounded-full inline-block"
            style={{ backgroundColor: COLORS.forest, color: COLORS.sage }}
          >
            Voice: {voiceGender === "male" ? "Male" : "Female"} | Variations: {targetCount}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-md space-y-2">
          <Progress value={progressValue} className="h-2" />
          <div className="flex justify-between text-xs" style={{ color: COLORS.sage }}>
            <span>Processing</span>
            <span>{progressValue}%</span>
          </div>
        </div>

        {/* Warning */}
        <div
          className="flex items-center gap-2 text-xs px-4 py-2 rounded-full border"
          style={{
            backgroundColor: `${COLORS.forest}`,
            borderColor: `${COLORS.sage}33`,
            color: COLORS.sage,
          }}
        >
          <AlertCircle className="w-4" /> Jangan tutup halaman ini.
        </div>
      </CardContent>
    </Card>
  );
}
