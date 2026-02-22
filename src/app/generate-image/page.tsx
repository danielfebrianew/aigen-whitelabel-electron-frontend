'use client';

import React, { useState } from 'react';
import { Upload, Loader2, Sparkles, Image as ImageIcon, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import toast, { Toaster } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  setProductName,
  setProductDescription,
  setCategory,
  setBackground,
  setVariantCount,
  resetImageGenerator,
} from '@/store/imageGeneratorSlice';
import { VariantCard } from './_components/variantCard';
import { ApiResponse, GenerationData } from './_types';
import { C } from '@/lib/colors';

// ─── Category options ─────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  { value: 'fashion', label: 'Fashion / Wearable' },
  { value: 'handheld', label: 'Handheld / Lifestyle' },
  { value: 'food_beverage', label: 'Food & Beverage' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GeneratePage() {
  const dispatch = useDispatch();

  // Redux-backed form state
  const productName = useSelector((state: RootState) => state.imageGenerator.productName);
  const productDescription = useSelector((state: RootState) => state.imageGenerator.productDescription);
  const category = useSelector((state: RootState) => state.imageGenerator.category);
  const background = useSelector((state: RootState) => state.imageGenerator.background);
  const variantCount = useSelector((state: RootState) => state.imageGenerator.variantCount);

  // Local-only state (files can't be serialized in Redux)
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [productFile, setProductFile] = useState<File | null>(null);
  const [modelPreview, setModelPreview] = useState<string | null>(null);
  const [productPreview, setProductPreview] = useState<string | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerationData | null>(null);

  // ─── Handlers ───────────────────────────────────────────────────────────

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'model' | 'product') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar (Max 5MB)');
      return;
    }

    const url = URL.createObjectURL(file);
    if (type === 'model') {
      setModelFile(file);
      setModelPreview(url);
    } else {
      setProductFile(file);
      setProductPreview(url);
    }
  };

  const removeFile = (type: 'model' | 'product') => {
    if (type === 'model') {
      setModelFile(null);
      setModelPreview(null);
    } else {
      setProductFile(null);
      setProductPreview(null);
    }
  };

  const handleReset = () => {
    dispatch(resetImageGenerator());
    setModelFile(null);
    setProductFile(null);
    setModelPreview(null);
    setProductPreview(null);
    setResult(null);
    toast.success('Form direset!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!productFile || !productName || !productDescription) {
      toast.error('Lengkapi Nama Produk, Deskripsi, dan Foto Produk.', {
        position: 'top-center',
        duration: 4000,
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    const loadingToast = toast.loading('Sedang memproses gambar...', { position: 'top-center' });

    try {
      const formData = new FormData();
      formData.append('productName', productName);
      formData.append('productDescription', productDescription);
      formData.append('category', category);
      formData.append('variantCount', variantCount.toString());
      if (background.trim()) formData.append('background', background.trim());
      formData.append('productImage', productFile);
      if (modelFile) formData.append('modelImage', modelFile);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      const res = await fetch(`${API_URL}/api/v1/generate-image`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const data: ApiResponse = await res.json();

      if (res.ok && data.statusCode === 201) {
        setResult(data.data);
        toast.success(`Berhasil! ${data.data.successfulVariants} varian dibuat.`, {
          id: loadingToast,
        });
      } else {
        throw new Error(data.message || 'Gagal melakukan generate image');
      }
    } catch (error: any) {
      toast.error(error.message || 'Terjadi kesalahan sistem', {
        id: loadingToast,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (url: string, variantNumber: number, title: string) => {
    const dateStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const safeName = (s: string) => s.replace(/[^a-zA-Z0-9\u00C0-\u024F\s]/g, '').trim().replace(/\s+/g, '-');
    const filename = `${safeName(productName)}_${safeName(title)}_variant-${variantNumber}_${dateStr}.png`;

    if (window.electronAPI?.downloadFile) {
      const result = await window.electronAPI.downloadFile(url, filename);
      if (result.success) {
        toast.success(`Tersimpan di ${result.filePath}`);
      } else if (result.error) {
        toast.error(`Gagal menyimpan: ${result.error}`);
      }
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download dimulai!');
  };

  const estimatedTime = Math.round(variantCount * 12);

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8 pb-12">
      <Toaster />

      <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6">

        {/* ── Header ───────────────────────────────────────────────────────── */}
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
            Product Photography
          </h1>
          <p style={{ color: C.sage }} className="max-w-2xl mx-auto">
            Upload foto produk Anda, biarkan AI menggabungkannya menjadi varian foto studio profesional secara instan.
          </p>
        </div>

        {/* ── Top: Configuration Form (Horizontal) ───────────────────────── */}
        <Card
          className="shadow-lg border rounded-2xl w-full"
          style={{ borderColor: `${C.sage}33`, backgroundColor: C.forest }}
        >
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {/* Kolom 1: Nama, Kategori, Background */}
                <div className="flex flex-col gap-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="productName" style={{ color: C.sage }}>
                      Nama Produk <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="productName"
                      placeholder="Contoh: Jacket Canvas Polos"
                      value={productName}
                      onChange={(e) => dispatch(setProductName(e.target.value))}
                      required
                      style={{ backgroundColor: C.deepest, borderColor: `${C.sage}44`, color: C.mint }}
                      className="rounded-xl placeholder:text-[#8EB69B88]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="category" style={{ color: C.sage }}>
                      Kategori Produk <span className="text-red-400">*</span>
                    </Label>
                    <Select value={category} onValueChange={(v) => dispatch(setCategory(v))}>
                      <SelectTrigger id="category" className="rounded-xl" style={{ borderColor: `${C.sage}44`, backgroundColor: C.deepest, color: C.mint }}>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="background" style={{ color: C.sage }}>
                      Background <span className="text-xs font-normal" style={{ color: `${C.sage}aa` }}>(opsional)</span>
                    </Label>
                    <Input
                      id="background"
                      placeholder="Kosongkan untuk auto-pick"
                      value={background}
                      onChange={(e) => dispatch(setBackground(e.target.value))}
                      style={{ backgroundColor: C.deepest, borderColor: `${C.sage}44`, color: C.mint }}
                      className="rounded-xl placeholder:text-[#8EB69B88]"
                    />
                    <p className="text-[11px] leading-relaxed" style={{ color: `${C.sage}aa` }}>
                      Kalau kosong, AI otomatis menyesuaikan dengan warna produk.
                    </p>
                  </div>
                </div>

                {/* Kolom 2: Deskripsi, Jumlah Varian */}
                <div className="flex flex-col gap-5">
                  <div className="space-y-1.5 flex-1 flex flex-col">
                    <Label htmlFor="productDescription" style={{ color: C.sage }}>
                      Deskripsi Produk <span className="text-red-400">*</span>
                    </Label>
                    <Textarea
                      id="productDescription"
                      placeholder="Contoh: Jaket canvas polos, ringan & breathable, cocok untuk gaya kasual..."
                      className="resize-none rounded-xl flex-1 min-h-[110px] placeholder:text-[#8EB69B88]"
                      value={productDescription}
                      onChange={(e) => dispatch(setProductDescription(e.target.value))}
                      required
                      style={{ backgroundColor: C.deepest, borderColor: `${C.sage}44`, color: C.mint }}
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="variantCount" style={{ color: C.sage }}>Jumlah Varian</Label>
                      <Badge
                        variant="secondary"
                        className="font-semibold"
                        style={{ backgroundColor: `${C.medium}`, color: C.mint }}
                      >
                        {variantCount} gambar
                      </Badge>
                    </div>
                    <Slider
                      id="variantCount"
                      min={1}
                      max={6}
                      step={1}
                      value={[variantCount]}
                      onValueChange={(value) => dispatch(setVariantCount(value[0]))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs" style={{ color: `${C.sage}aa` }}>
                      <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span>
                    </div>
                    <p className="text-xs" style={{ color: `${C.sage}aa` }}>
                      Estimasi waktu: ~{estimatedTime} detik
                    </p>
                  </div>
                </div>

                {/* Kolom 3: Uploads & Submit */}
                <div className="flex flex-col gap-5 h-full">
                  <div className="grid grid-cols-2 gap-4">

                    {/* Upload Model */}
                    <div className="flex flex-col justify-end space-y-1.5 h-full">
                      <Label style={{ color: C.sage }}>
                        Foto Model <span className="text-[11px] font-normal" style={{ color: `${C.sage}aa` }}>(opsional)</span>
                      </Label>
                      <div className="relative group cursor-pointer">
                        <Input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          id="modelUpload"
                          onChange={(e) => handleFileChange(e, 'model')}
                        />
                        <Label
                          htmlFor="modelUpload"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all hover:opacity-80"
                          style={{
                            borderColor: modelPreview ? C.sage : `${C.sage}55`,
                            backgroundColor: modelPreview ? `${C.medium}55` : `${C.deepest}88`,
                          }}
                        >
                          {modelPreview ? (
                            <div className="relative w-full h-full p-1">
                              <img src={modelPreview} alt="Model" className="w-full h-full object-cover rounded-lg opacity-80" />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  removeFile('model');
                                }}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors shadow-sm"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center">
                              <Upload className="w-6 h-6 mb-2" style={{ color: `${C.sage}aa` }} />
                              <p className="text-xs text-center font-medium" style={{ color: `${C.sage}aa` }}>Upload Model</p>
                            </div>
                          )}
                        </Label>
                      </div>
                    </div>

                    {/* Upload Produk */}
                    <div className="flex flex-col justify-end space-y-1.5 h-full">
                      <Label style={{ color: C.sage }}>
                        Foto Produk <span className="text-red-400">*</span>
                      </Label>
                      <div className="relative group cursor-pointer">
                        <Input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          id="productUpload"
                          onChange={(e) => handleFileChange(e, 'product')}
                        />
                        <Label
                          htmlFor="productUpload"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all hover:opacity-80"
                          style={{
                            borderColor: productPreview ? C.sage : `${C.sage}55`,
                            backgroundColor: productPreview ? `${C.medium}55` : `${C.deepest}88`,
                          }}
                        >
                          {productPreview ? (
                            <div className="relative w-full h-full p-1">
                              <img src={productPreview} alt="Product" className="w-full h-full object-cover rounded-lg opacity-80" />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  removeFile('product');
                                }}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors shadow-sm"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center">
                              <ImageIcon className="w-6 h-6 mb-2" style={{ color: `${C.sage}aa` }} />
                              <p className="text-xs text-center font-medium" style={{ color: `${C.sage}aa` }}>Upload Produk</p>
                            </div>
                          )}
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-2 mt-auto">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 rounded-xl font-bold cursor-pointer hover:brightness-150"
                      onClick={handleReset}
                      disabled={isLoading}
                      style={{ borderColor: `${C.sage}44`, color: C.sage, backgroundColor: 'transparent' }}
                    >
                      <RotateCcw className="mr-1.5 h-4 w-4" />
                      Reset
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 text-white font-bold h-12 rounded-xl cursor-pointer transition-all hover:brightness-110 shadow-md"
                      disabled={isLoading}
                      style={{ backgroundColor: C.medium }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Generating (~{estimatedTime}s)...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Generate {variantCount} {variantCount === 1 ? 'Image' : 'Images'}
                        </>
                      )}
                    </Button>
                  </div>

                </div>

              </div>
            </form>
          </CardContent>
        </Card>

        {/* ── Bottom: Results ────────────────────────────────────────────── */}
        <div className="w-full space-y-6">

          {/* Empty state */}
          {!isLoading && !result && (
            <div
              className="w-full min-h-[350px] flex flex-col items-center justify-center border-2 border-dashed rounded-2xl"
              style={{ borderColor: `${C.sage}33`, backgroundColor: `${C.forest}` }}
            >
              <ImageIcon className="w-16 h-16 mb-4 opacity-30" style={{ color: C.sage }} />
              <p style={{ color: C.sage }}>Hasil generate akan muncul di sini</p>
            </div>
          )}

          {/* Skeleton loader */}
          {isLoading && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(variantCount)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-[280px] w-full rounded-2xl" style={{ backgroundColor: `${C.sage}33` }} />
                  <Skeleton className="h-4 w-3/4 rounded-lg" style={{ backgroundColor: `${C.sage}33` }} />
                </div>
              ))}
            </div>
          )}

          {/* Actual Result */}
          {result && (
            <div className="space-y-6 animate-in fade-in duration-500 slide-in-from-bottom-4">

              {/* Summary bar */}
              <div
                className="p-5 rounded-2xl shadow-sm border space-y-3"
                style={{ backgroundColor: C.forest, borderColor: `${C.sage}33` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: C.mint }}>Generation Complete</h2>
                    <p className="text-sm mt-1" style={{ color: C.sage }}>
                      Waktu proses: {(result.processingTime / 1000).toFixed(1)} detik
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 text-sm font-semibold"
                      style={{ backgroundColor: C.medium, color: C.mint }}
                    >
                      {result.successfulVariants} Sukses
                    </Badge>
                    {result.failedVariants > 0 && (
                      <Badge variant="destructive" className="px-3 py-1 text-sm font-semibold">
                        {result.failedVariants} Gagal
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3" style={{ borderTop: `1px solid ${C.sage}22` }}>
                  <Badge variant="outline" style={{ color: C.mint, borderColor: `${C.sage}44` }}>
                    {result.productName}
                  </Badge>
                  <Badge variant="outline" className="capitalize" style={{ color: C.sage, borderColor: `${C.sage}44` }}>
                    {result.category.replace('_', ' ')}
                  </Badge>
                  {result.background && (
                    <Badge variant="outline" style={{ color: C.sage, borderColor: `${C.sage}44` }}>
                      {result.background}
                    </Badge>
                  )}
                  <span className="text-xs self-center ml-auto font-medium" style={{ color: `${C.sage}aa` }}>
                    Job ID: <span className="opacity-75">{result.jobId}</span>
                  </span>
                </div>
              </div>

              {/* Variant grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {result.variants.map((variant) => (
                  <VariantCard
                    key={variant.variantNumber}
                    variant={variant}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
