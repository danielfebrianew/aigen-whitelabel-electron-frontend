'use client';

import { Download, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import toast from 'react-hot-toast';

const COLORS = {
  deepest: '#051F20',
  dark: '#0B2B26',
  forest: '#163832',
  medium: '#235347',
  sage: '#8EB69B',
  mint: '#DAF1DE',
  white: '#FFFFFF',
} as const;

interface VideoResultCardProps {
  urls: string[];
}

export function VideoResultCard({ urls }: VideoResultCardProps) {
  const handleDownload = async (url: string, index: number) => {
    const filename = `pro-video-${index + 1}.mp4`;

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
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download dimulai!');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5" style={{ color: COLORS.sage }} />
        <h3 className="text-lg font-bold" style={{ color: COLORS.mint }}>Video Berhasil Dibuat</h3>
        <Badge style={{ backgroundColor: COLORS.medium, color: COLORS.mint, borderColor: COLORS.forest }}>
          {urls.length} {urls.length === 1 ? 'video' : 'videos'}
        </Badge>
      </div>

      {urls.map((url, index) => (
        <Card key={index} className="shadow-sm" style={{ backgroundColor: COLORS.dark, borderColor: COLORS.forest }}>
          <CardContent className="p-4 space-y-3">
            <video
              src={url}
              controls
              autoPlay
              muted
              className="w-full rounded-lg bg-black"
              style={{ maxHeight: '400px' }}
            />
            <div className="flex items-center justify-between">
              <span className="text-sm" style={{ color: COLORS.sage }}>Video {index + 1}</span>
              {/* <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownload(url, index)}
                className="gap-2 hover:opacity-90 transition-opacity"
                style={{ borderColor: COLORS.forest, color: COLORS.mint, backgroundColor: COLORS.forest }}
              >
                <Download className="w-4 h-4" />
                Download
              </Button> */}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
