"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  ImagePlus,
  Loader2,
  X,
  Crop,
  Check,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronRight,
  Sparkles,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CropData, ImageFile, StepUploadProps } from "../_types";
import { TARGET_RATIO } from "../_constants";
import { ProductNameInput } from "../_components";

// =============================================================================
// COLOR PALETTE
// =============================================================================
const COLORS = {
  deepest: "#051F20",
  dark: "#0B2B26",
  forest: "#163832",
  medium: "#235347",
  sage: "#8EB69B",
  mint: "#DAF1DE",
  white: "#FFFFFF",
} as const;

// =============================================================================
// CROP MODAL COMPONENT
// =============================================================================
function CropModal({
  image,
  onSave,
  onClose,
}: {
  image: ImageFile;
  onSave: (croppedUrl: string, cropData: CropData) => void;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.width, height: img.height });
      const imgRatio = img.width / img.height;
      if (imgRatio > TARGET_RATIO) {
        setPosition({ x: -(img.width / img.height - TARGET_RATIO) * 50, y: 0 });
      } else {
        setPosition({ x: 0, y: -(1 / imgRatio - 1 / TARGET_RATIO) * 50 });
      }
    };
    img.src = image.originalUrl;
  }, [image.originalUrl]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleSave = () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const img = new Image();

    img.onload = () => {
      const containerWidth = 270;
      const containerHeight = 480;

      const displayScale =
        Math.max(containerWidth / img.width, containerHeight / img.height) *
        scale;

      const imgDisplayWidth = img.width * displayScale;
      const imgDisplayHeight = img.height * displayScale;

      const sourceX =
        (-position.x + (containerWidth - imgDisplayWidth) / 2) / displayScale;
      const sourceY =
        (-position.y + (containerHeight - imgDisplayHeight) / 2) / displayScale;
      const sourceW = containerWidth / displayScale;
      const sourceH = containerHeight / displayScale;

      canvas.width = 1080;
      canvas.height = 1920;

      ctx.drawImage(
        img,
        Math.max(0, sourceX),
        Math.max(0, sourceY),
        Math.min(sourceW, img.width),
        Math.min(sourceH, img.height),
        0,
        0,
        1080,
        1920
      );

      onSave(canvas.toDataURL("image/jpeg", 0.92), {
        x: position.x,
        y: position.y,
        scale,
      });
    };
    img.src = image.originalUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="rounded-3xl p-7 max-w-lg w-full mx-4 shadow-2xl border"
        style={{
          backgroundColor: COLORS.dark,
          borderColor: COLORS.forest,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3
              className="text-lg font-semibold tracking-tight"
              style={{ color: COLORS.mint }}
            >
              Sesuaikan Crop
            </h3>
            <p className="text-sm mt-1" style={{ color: COLORS.sage }}>
              Geser & zoom untuk mengatur posisi
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: COLORS.forest }}
          >
            <X className="w-5 h-5" style={{ color: COLORS.sage }} />
          </button>
        </div>

        {/* Crop Area */}
        <div
          ref={containerRef}
          className="relative mx-auto overflow-hidden rounded-2xl cursor-move"
          style={{
            width: 270,
            height: 480,
            backgroundColor: COLORS.deepest,
            boxShadow: `0 0 0 2px ${COLORS.forest}`,
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div
            className="absolute transition-transform duration-75"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transformOrigin: "center",
            }}
          >
            <img
              src={image.originalUrl}
              alt="Crop preview"
              className="max-w-none"
              style={{
                width:
                  imageDimensions.width > imageDimensions.height
                    ? "auto"
                    : "270px",
                height:
                  imageDimensions.width > imageDimensions.height
                    ? "480px"
                    : "auto",
              }}
              draggable={false}
            />
          </div>

          {/* Grid Overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="w-full h-full grid grid-cols-3 grid-rows-3">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="border"
                  style={{ borderColor: `${COLORS.sage}22` }}
                />
              ))}
            </div>
          </div>

          {/* Drag indicator */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 hover:opacity-100 transition-opacity">
            <div
              className="backdrop-blur-sm rounded-full p-3"
              style={{ backgroundColor: `${COLORS.deepest}88` }}
            >
              <Move className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            className="p-2.5 rounded-full transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: COLORS.forest, color: COLORS.mint }}
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <div
            className="flex items-center gap-2 px-5 py-2 rounded-full"
            style={{ backgroundColor: COLORS.forest }}
          >
            <span
              className="text-sm font-medium w-16 text-center tabular-nums"
              style={{ color: COLORS.mint }}
            >
              {Math.round(scale * 100)}%
            </span>
          </div>

          <button
            onClick={() => setScale((s) => Math.min(3, s + 0.1))}
            className="p-2.5 rounded-full transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: COLORS.forest, color: COLORS.mint }}
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              setScale(1);
              setPosition({ x: 0, y: 0 });
            }}
            className="p-2.5 rounded-full transition-all duration-200 hover:scale-105 ml-1"
            style={{ backgroundColor: COLORS.forest, color: COLORS.mint }}
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl h-11 font-medium transition-all duration-200 cursor-pointer"
            style={{
              borderColor: COLORS.forest,
              color: COLORS.sage,
              backgroundColor: "transparent",
            }}
          >
            Batal
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 rounded-xl h-11 font-medium transition-all duration-200 hover:brightness-110 cursor-pointer"
            style={{
              backgroundColor: COLORS.medium,
              color: COLORS.white,
            }}
          >
            <Check className="w-4 h-4 mr-2" />
            Simpan
          </Button>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// IMAGE CARD COMPONENT
// =============================================================================
function ImageCard({
  image,
  index,
  onRemove,
  onCrop,
  isProcessing,
}: {
  image: ImageFile;
  index: number;
  onRemove: () => void;
  onCrop: () => void;
  isProcessing: boolean;
}) {
  return (
    <div
      className="group relative animate-in fade-in slide-in-from-bottom-4 duration-300"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div
        className="relative aspect-9/16 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 group-hover:shadow-xl"
        style={{
          backgroundColor: COLORS.deepest,
          boxShadow: `0 0 0 1px ${COLORS.sage}33, 0 10px 20px -5px ${COLORS.deepest}88`,
        }}
      >
        {/* Image */}
        <img
          src={image.croppedUrl}
          alt={`Upload ${index + 1}`}
          className="w-full h-full object-cover"
        />

        {/* Processing Overlay */}
        {isProcessing && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: `${COLORS.deepest}cc` }}
          >
            <div className="flex flex-col items-center gap-2">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: COLORS.sage }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: COLORS.sage }}
              >
                Memproses...
              </span>
            </div>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* Top Actions */}
          <div className="absolute top-3 right-3 flex gap-2">
            <button
              onClick={onRemove}
              className="p-2 rounded-full transition-all duration-200 hover:scale-110 shadow-lg backdrop-blur-sm"
              style={{
                backgroundColor: "#dc2626dd",
              }}
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Bottom Actions */}
          <div className="absolute bottom-3 inset-x-3">
            <button
              onClick={onCrop}
              className="w-full flex items-center justify-center gap-2 py-2.5 backdrop-blur-sm rounded-xl transition-all duration-200 border"
              style={{
                backgroundColor: `${COLORS.medium}66`,
                borderColor: `${COLORS.sage}55`,
              }}
            >
              <Crop className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">
                Sesuaikan Crop
              </span>
            </button>
          </div>
        </div>

        {/* Index Badge */}
        <div
          className="absolute top-3 left-3 w-7 h-7 backdrop-blur-sm rounded-full flex items-center justify-center border"
          style={{
            backgroundColor: `${COLORS.deepest}aa`,
            borderColor: `${COLORS.sage}44`,
          }}
        >
          <span
            className="text-xs font-bold tabular-nums"
            style={{ color: COLORS.mint }}
          >
            {index + 1}
          </span>
        </div>

        {/* Ratio badge (visible when not hovering) */}
        <div className="absolute bottom-3 left-3 group-hover:opacity-0 transition-opacity duration-200">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 backdrop-blur-sm rounded-full"
            style={{ backgroundColor: `${COLORS.medium}dd` }}
          >
            <Check className="w-3 h-3" style={{ color: COLORS.mint }} />
            <span
              className="text-xs font-semibold"
              style={{ color: COLORS.mint }}
            >
              9:16
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// AUTO-CROP UTILITY
// =============================================================================
function autoCropToRatio(
  imageUrl: string,
  ratio: number = TARGET_RATIO
): Promise<{ croppedUrl: string; cropData: CropData }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      const imgRatio = img.width / img.height;
      let sourceX = 0,
        sourceY = 0,
        sourceW = img.width,
        sourceH = img.height;

      if (imgRatio > ratio) {
        sourceW = img.height * ratio;
        sourceX = (img.width - sourceW) / 2;
      } else {
        sourceH = img.width / ratio;
        sourceY = (img.height - sourceH) / 2;
      }

      const outputH = Math.min(1920, sourceH);
      const outputW = outputH * ratio;
      canvas.width = outputW;
      canvas.height = outputH;

      ctx.drawImage(
        img,
        sourceX,
        sourceY,
        sourceW,
        sourceH,
        0,
        0,
        outputW,
        outputH
      );

      resolve({
        croppedUrl: canvas.toDataURL("image/jpeg", 0.92),
        cropData: { x: sourceX / img.width, y: sourceY / img.height, scale: 1 },
      });
    };
    img.src = imageUrl;
  });
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export function StepUpload({
  fileInputRef,
  onFilesReady,
  onProcessImages,
  isLoading,
}: StepUploadProps) {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [cropModalImage, setCropModalImage] = useState<ImageFile | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );

    for (const file of fileArray) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const originalUrl = URL.createObjectURL(file);

      const newImage: ImageFile = {
        id,
        file,
        originalUrl,
        croppedUrl: originalUrl,
        cropData: { x: 0, y: 0, scale: 1 },
      };

      setImages((prev) => [...prev, newImage]);
      setProcessingIds((prev) => new Set(prev).add(id));

      const { croppedUrl, cropData } = await autoCropToRatio(originalUrl);

      setImages((prev) =>
        prev.map((img) =>
          img.id === id ? { ...img, croppedUrl, cropData } : img
        )
      );

      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  useEffect(() => {
    const convertToFiles = async () => {
      const files = await Promise.all(
        images.map(async (img) => {
          const res = await fetch(img.croppedUrl);
          const blob = await res.blob();
          return new File([blob], img.file.name, { type: "image/jpeg" });
        })
      );
      onFilesReady(files);
    };

    if (images.length > 0) convertToFiles();
    else onFilesReady([]);
  }, [images, onFilesReady]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
    e.target.value = "";
  };
  const removeImage = (id: string) => {
    setImages((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img) URL.revokeObjectURL(img.originalUrl);
      return prev.filter((i) => i.id !== id);
    });
  };
  const handleCropSave = (croppedUrl: string, cropData: CropData) => {
    if (!cropModalImage) return;
    setImages((prev) =>
      prev.map((img) =>
        img.id === cropModalImage.id ? { ...img, croppedUrl, cropData } : img
      )
    );
    setCropModalImage(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* 2-COLUMN LAYOUT WRAPPER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        
        {/* LEFT COLUMN */}
        <div className="w-full flex flex-col gap-6">
          
          {/* Box 1: Header + Product Name Input */}
          <div 
            className="flex flex-col p-6 rounded-3xl border transition-all duration-300"
            style={{
              backgroundColor: "transparent",
              borderColor: `${COLORS.sage}33`,
            }}
          >
            {/* Component Input */}
            <ProductNameInput />
          </div>

          {/* Box 2: Product Description */}
          <div 
            className="flex flex-col flex-1 p-6 rounded-3xl border transition-all duration-300"
            style={{
              backgroundColor: "transparent",
              borderColor: `${COLORS.sage}33`,
            }}
          >
            <label 
              className="text-sm font-semibold mb-3 tracking-wide" 
              style={{ color: COLORS.sage }}
            >
              Deskripsi Produk <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full rounded-xl p-4 text-sm outline-none resize-none transition-all duration-200 flex-1 placeholder:text-opacity-50"
              style={{
                backgroundColor: COLORS.deepest,
                color: COLORS.mint,
                minHeight: "120px"
              }}
              placeholder="Contoh: Ringan, responsif, ideal untuk lari jarak jauh, bantalan Zoom Air..."
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Upload Drop Zone */}
        <div
          className="h-full relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center py-12 px-8 text-center"
          style={{
            borderColor: isDragOver ? COLORS.sage : `${COLORS.sage}55`,
            backgroundColor: isDragOver ? COLORS.forest : COLORS.deepest,
            minHeight: "280px"
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleInputChange}
            disabled={isLoading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />

          {/* Icon */}
          <div
            className="mb-5 p-5 rounded-2xl shadow-sm transition-all duration-300 pointer-events-none"
            style={{
              backgroundColor: COLORS.forest,
              boxShadow: `0 4px 16px ${COLORS.deepest}88`,
            }}
          >
            {isLoading ? (
              <Loader2
                className="w-9 h-9 animate-spin"
                style={{ color: COLORS.sage }}
              />
            ) : (
              <Upload className="w-9 h-9" style={{ color: COLORS.sage }} />
            )}
          </div>

          {/* Text */}
          <h3
            className="text-xl font-bold tracking-tight mb-1.5 pointer-events-none"
            style={{ color: COLORS.mint }}
          >
            {isDragOver ? "Lepaskan file disini" : "Upload Foto Produk"}
          </h3>
          <p
            className="text-sm mb-8 max-w-sm mx-auto leading-relaxed pointer-events-none"
            style={{ color: COLORS.sage }}
          >
            Seret gambar ke sini atau klik untuk memilih.{" "}
            <span className="font-medium" style={{ color: COLORS.mint }}>
              JPG, PNG, WebP
            </span>{" "}
            — otomatis crop ke{" "}
            <span
              className="font-semibold px-1.5 py-0.5 rounded-md text-xs"
              style={{
                backgroundColor: `${COLORS.medium}44`,
                color: COLORS.mint,
              }}
            >
              9:16
            </span>
          </p>

          {/* Visual Button */}
          <div className="pointer-events-none">
            <Button
              variant="outline"
              type="button"
              className="rounded-xl h-11 px-6 font-semibold tracking-wide transition-all duration-200 cursor-pointer"
              style={{
                backgroundColor: COLORS.forest,
                borderColor: `${COLORS.sage}55`,
                color: COLORS.mint,
              }}
            >
              <ImagePlus className="w-4 h-4 mr-2" />
              Pilih Gambar
            </Button>
          </div>
        </div>
      </div>
      {/* END OF 2-COLUMN LAYOUT WRAPPER */}

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="space-y-5">
          {/* Header Row */}
          <div
            className="flex items-center justify-between px-5 py-4 rounded-2xl border"
            style={{
              backgroundColor: COLORS.forest,
              borderColor: `${COLORS.sage}22`,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${COLORS.medium}44` }}
              >
                <Sparkles
                  className="w-4.5 h-4.5"
                  style={{ color: COLORS.mint }}
                />
              </div>
              <div>
                <h3
                  className="font-bold text-sm tracking-tight"
                  style={{ color: COLORS.mint }}
                >
                  Siap Diproses
                </h3>
                <p className="text-xs" style={{ color: COLORS.sage }}>
                  {images.length} foto telah di-crop otomatis
                </p>
              </div>
            </div>

            <Button
              onClick={onProcessImages}
              disabled={isLoading || processingIds.size > 0}
              className="rounded-xl h-10 px-5 font-semibold shadow-md transition-all duration-200 hover:shadow-lg hover:brightness-110 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: COLORS.medium,
                color: COLORS.white,
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Memproses...
                </>
              ) : (
                <>
                  Lanjut
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>

          {/* Image Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map((image, index) => (
              <ImageCard
                key={image.id}
                image={image}
                index={index}
                onRemove={() => removeImage(image.id)}
                onCrop={() => setCropModalImage(image)}
                isProcessing={processingIds.has(image.id)}
              />
            ))}

            {/* Add More Card */}
            <div
              className="relative group cursor-pointer aspect-9/16 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-3 hover:shadow-md"
              style={{
                borderColor: `${COLORS.sage}44`,
                backgroundColor: COLORS.deepest,
              }}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleInputChange}
                disabled={isLoading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center pointer-events-none shadow-sm transition-all duration-200 group-hover:scale-105"
                style={{
                  backgroundColor: COLORS.forest,
                  boxShadow: `0 2px 8px ${COLORS.deepest}66`,
                }}
              >
                <ImagePlus
                  className="w-5 h-5 transition-colors duration-200"
                  style={{ color: COLORS.sage }}
                />
              </div>
              <span
                className="text-sm font-semibold pointer-events-none transition-colors duration-200"
                style={{ color: COLORS.sage }}
              >
                Tambah Lagi
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Crop Modal */}
      {cropModalImage && (
        <CropModal
          image={cropModalImage}
          onSave={handleCropSave}
          onClose={() => setCropModalImage(null)}
        />
      )}
    </div>
  );
}