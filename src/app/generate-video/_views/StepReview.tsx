// =============================================================================
// STEP 2: REVIEW & SETTINGS VIEW
// =============================================================================

"use client";

import { useDispatch, useSelector } from "react-redux";
import { Settings2, Mic, Play, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { setScript, setStep, setTargetCount, setVoiceGender } from "@/store/videoGeneratorSlice";
import { VOICE_OPTIONS } from "../_constants";
import type { VideoGeneratorState, CountLimits } from "../_types";

const COLORS = {
  deepest: "#051F20",
  dark: "#0B2B26",
  forest: "#163832",
  medium: "#235347",
  sage: "#8EB69B",
  mint: "#DAF1DE",
  white: "#FFFFFF",
} as const;

interface StepReviewProps {
  countLimits: CountLimits;
  onGenerateVideo: () => void;
}

export function StepReview({ countLimits, onGenerateVideo }: StepReviewProps) {
  const dispatch = useDispatch();

  const { script, targetCount, voiceGender } = useSelector(
    (state: { videoGenerator: VideoGeneratorState }) => state.videoGenerator
  );

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto w-full">

      {/* GRID CONTAINER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

        {/* LEFT COLUMN: CONFIGURATION */}
        <Card
          className="shadow-none h-full border rounded-2xl"
          style={{ backgroundColor: COLORS.forest, borderColor: `${COLORS.sage}22` }}
        >
          <CardContent className="space-y-6 pt-6">

            {/* Variation Count Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label
                  className="text-sm font-medium flex items-center gap-2"
                  style={{ color: COLORS.sage }}
                >
                  <Settings2 className="w-4 h-4" style={{ color: COLORS.sage }} />
                  Jumlah Variasi
                </label>
                <div
                  className="border px-3 py-1 rounded-md"
                  style={{ backgroundColor: COLORS.deepest, borderColor: `${COLORS.sage}33` }}
                >
                  <span className="text-lg font-bold" style={{ color: COLORS.mint }}>{targetCount}</span>
                  <span className="text-xs ml-1" style={{ color: COLORS.sage }}>videos</span>
                </div>
              </div>

              <input
                type="range"
                min={countLimits.min}
                max={countLimits.max}
                value={targetCount}
                onChange={(e) => dispatch(setTargetCount(Number(e.target.value)))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ backgroundColor: COLORS.deepest, accentColor: COLORS.medium }}
              />

              <div className="flex justify-between text-xs font-medium" style={{ color: COLORS.sage }}>
                <span>Min: {countLimits.min}</span>
                <span>Max: {countLimits.max}</span>
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${COLORS.sage}22` }}></div>

            {/* Voice Gender Select */}
            <div className="space-y-3">
              <label
                className="text-sm font-medium flex items-center gap-2"
                style={{ color: COLORS.sage }}
              >
                <Mic className="w-4 h-4" style={{ color: COLORS.sage }} />
                Suara Voiceover
              </label>
              <div className="relative">
                <select
                  value={voiceGender}
                  onChange={(e) => dispatch(setVoiceGender(e.target.value))}
                  className="w-full p-2.5 pl-3 border text-sm rounded-xl block appearance-none shadow-sm"
                  style={{
                    backgroundColor: COLORS.deepest,
                    borderColor: `${COLORS.sage}33`,
                    color: COLORS.mint,
                  }}
                >
                  {VOICE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3" style={{ color: COLORS.sage }}>
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* RIGHT COLUMN: VOICEOVER SCRIPT */}
        <Card
          className="flex flex-col shadow-sm h-full border rounded-2xl"
          style={{ backgroundColor: COLORS.deepest, borderColor: `${COLORS.sage}22` }}
        >
          <CardContent className="p-0 h-full">
            <Textarea
              value={script}
              onChange={(e) => dispatch(setScript(e.target.value))}
              className="h-full min-h-60 w-full resize-none text-base leading-relaxed border-0 rounded-2xl p-6 focus-visible:ring-0 transition-colors"
              placeholder="Tulis naskah video di sini..."
              style={{
                backgroundColor: COLORS.deepest,
                color: COLORS.mint,
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex gap-4 pt-2">
        <Button
          variant="outline"
          onClick={() => dispatch(setStep(1))}
          className="flex-1 h-12 rounded-xl cursor-pointer"
          style={{
            borderColor: `${COLORS.sage}44`,
            backgroundColor: "transparent",
            color: COLORS.sage,
          }}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Button
          onClick={onGenerateVideo}
          className="flex-3 shadow-md hover:shadow-lg transition-all h-12 text-base font-semibold rounded-xl cursor-pointer hover:brightness-110"
          style={{
            backgroundColor: COLORS.medium,
            color: COLORS.white,
          }}
        >
          <Play className="w-5 h-5 mr-2 fill-current" />
          Generate {targetCount} Videos
        </Button>
      </div>
    </div>
  );
}
