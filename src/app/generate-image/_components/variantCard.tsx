"use client";

import { useState } from "react";
import { Download, X, ChevronDown, ExternalLink } from "lucide-react";
import { Card, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageVariant } from "../_types/index";
import { C } from "@/lib/colors";

function friendlyError(raw: string | null): string {
  if (!raw) return "Terjadi kesalahan yang tidak diketahui.";
  const lower = raw.toLowerCase();
  if (lower.includes("429") || lower.includes("quota") || lower.includes("resource_exhausted") || lower.includes("rate") )
    return "Kuota Gemini API habis. Silakan isi saldo atau tunggu beberapa saat lalu coba lagi.";
  if (lower.includes("401") || lower.includes("unauthorized") || lower.includes("api_key"))
    return "API key tidak valid atau sudah expired. Periksa konfigurasi API key Anda.";
  if (lower.includes("403") || lower.includes("forbidden") || lower.includes("permission"))
    return "Akses ditolak. Periksa permission API key Anda.";
  if (lower.includes("500") || lower.includes("internal"))
    return "Server sedang bermasalah. Coba lagi dalam beberapa saat.";
  if (lower.includes("timeout") || lower.includes("timed out") || lower.includes("deadline"))
    return "Request timeout. Coba lagi dengan jumlah varian lebih sedikit.";
  if (lower.includes("network") || lower.includes("failed to fetch") || lower.includes("econnrefused"))
    return "Gagal terhubung ke server. Periksa koneksi internet Anda.";
  if (lower.includes("safety") || lower.includes("blocked") || lower.includes("content_filter"))
    return "Konten diblokir oleh safety filter. Coba ubah deskripsi produk Anda.";
  if (raw.length > 150) return "Gagal generate gambar. Silakan coba lagi.";
  return raw;
}

interface VariantCardProps {
  variant: ImageVariant;
  onDownload: (url: string, num: number, title: string) => void;
}

export function VariantCard({ variant, onDownload }: VariantCardProps) {
  const [showPrompt, setShowPrompt] = useState(false);

  const formattedTime = new Date(variant.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card
      className="overflow-hidden group relative border shadow-md flex flex-col h-full rounded-2xl"
      style={{ borderColor: `${C.sage}44`, backgroundColor: C.white }}
    >
      {/* ─── Image Section ─── */}
      {variant.imageUrl ? (
        <div className="relative aspect-[9/16]" style={{ backgroundColor: `${C.mint}33` }}>
          <img
            src={variant.imageUrl}
            alt={`Variant ${variant.variantNumber}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Overlay Buttons */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]" style={{ backgroundColor: `${C.deepest}66` }}>
            <Button
              size="sm"
              variant="secondary"
              className="rounded-xl cursor-pointer"
              onClick={() => window.open(variant.imageUrl!, '_blank')}
              style={{ backgroundColor: `${C.forest}dd`, color: C.mint }}
            >
              <ExternalLink className="w-4 h-4 mr-1" /> View
            </Button>
            <Button
              size="sm"
              className="rounded-xl cursor-pointer"
              onClick={() => onDownload(variant.imageUrl!, variant.variantNumber, variant.title)}
              style={{ backgroundColor: C.mint, color: C.deepest }}
            >
              <Download className="w-4 h-4 mr-1" /> Save
            </Button>
          </div>
        </div>
      ) : (
        <div className="aspect-[9/16] flex items-center justify-center flex-col p-4 text-center border-b" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
          <X className="w-8 h-8 mb-2 opacity-50 text-red-500" />
          <p className="text-sm font-medium text-red-500">Gagal Generate</p>
          <p className="text-xs mt-1 text-red-400 break-words w-full px-2">
            {friendlyError(variant.error)}
          </p>
        </div>
      )}

      {/* ─── Footer Section ─── */}
      <CardFooter className="p-3 flex flex-col items-start gap-3 flex-grow" style={{ backgroundColor: C.white }}>
        <div className="w-full flex justify-between items-start gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: C.sage }}>
              Variant #{variant.variantNumber}
            </span>
            <span className="text-sm font-semibold line-clamp-1" style={{ color: C.deepest }} title={variant.title}>
              {variant.title}
            </span>
          </div>
          <Badge variant="outline" className="text-[10px] font-normal shrink-0" style={{ color: C.sage, borderColor: `${C.sage}55` }}>
            {formattedTime}
          </Badge>
        </div>

        <div className="w-full mt-auto">
          <button
            onClick={() => setShowPrompt(!showPrompt)}
            className="w-full flex items-center justify-between text-xs transition-colors py-1 group/btn cursor-pointer"
            style={{ color: C.medium }}
          >
            <span className="font-medium group-hover/btn:underline">
              {showPrompt ? 'Sembunyikan prompt' : 'Lihat prompt'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${showPrompt ? 'rotate-180' : ''}`}
            />
          </button>

          {showPrompt && (
            <div
              className="mt-2 text-xs rounded-xl p-2.5 leading-relaxed border animate-in slide-in-from-top-1 fade-in duration-200 max-h-32 overflow-y-auto"
              style={{ backgroundColor: `${C.mint}55`, borderColor: `${C.sage}33`, color: C.forest }}
            >
              {variant.prompt}
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
