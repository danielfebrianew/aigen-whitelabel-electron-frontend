import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Download, Loader2, Sparkles } from "lucide-react";
import { ProJobDetail } from "@/types/gallery";
import { C } from "@/lib/colors";
import toast from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface ProJobDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
}

export function ProJobDetailModal({ isOpen, onClose, jobId }: ProJobDetailModalProps) {
  const [jobDetail, setJobDetail] = useState<ProJobDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!jobId) {
      setJobDetail(null);
      return;
    }

    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/gallery/jobs/${jobId}`, {
          method: 'GET',
          credentials: 'include',
        });
        const json = await res.json();
        if (res.ok) {
          setJobDetail(json.data);
        }
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [jobId]);

  const handleDownload = (url: string, index: number) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `pro-video-${index + 1}.mp4`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download dimulai!');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border"
        style={{ backgroundColor: C.white, borderColor: `${C.sage}44` }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl" style={{ color: C.deepest }}>
            <Sparkles className="w-5 h-5" style={{ color: C.medium }} />
            {isLoading ? "Loading..." : jobDetail?.productName}
          </DialogTitle>
          <DialogDescription style={{ color: C.sage }}>
            {jobId} • Pro Video
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: C.medium }} />
          </div>
        ) : (
          <ScrollArea className="flex-1 pr-4">
            {/* Videos */}
            {jobDetail?.resultUrls && jobDetail.resultUrls.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {jobDetail.resultUrls.map((url, index) => (
                  <div
                    key={index}
                    className="rounded-xl overflow-hidden border"
                    style={{ borderColor: `${C.sage}33`, backgroundColor: `${C.mint}22` }}
                  >
                    <video
                      src={url}
                      controls
                      muted
                      className="w-full bg-black"
                      style={{ maxHeight: '280px' }}
                    />
                    <div
                      className="flex items-center justify-between px-3 py-2"
                      style={{ borderTop: `1px solid ${C.sage}22` }}
                    >
                      <span className="text-xs" style={{ color: C.sage }}>
                        Video {index + 1}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(url, index)}
                        className="gap-1.5 h-7 text-xs rounded-lg"
                        style={{ borderColor: `${C.sage}55`, color: C.medium }}
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed mb-6"
                style={{ borderColor: `${C.sage}33`, color: C.sage }}
              >
                <p className="text-sm">Tidak ada video tersedia</p>
              </div>
            )}

            {/* Generated Prompt */}
            {jobDetail?.generatedPrompt && (
              <div
                className="p-4 rounded-2xl mt-4 border"
                style={{ backgroundColor: `${C.mint}33`, borderColor: `${C.sage}22` }}
              >
                <h4
                  className="font-semibold mb-2 text-sm uppercase"
                  style={{ color: C.sage }}
                >
                  Generated Prompt (GPT-4o Vision)
                </h4>
                <pre className="text-sm leading-relaxed whitespace-pre-wrap font-mono" style={{ color: C.forest }}>
                  {jobDetail.generatedPrompt}
                </pre>
              </div>
            )}

            {/* Product Description */}
            {jobDetail?.productDescription && (
              <div
                className="p-4 rounded-2xl mt-4 border"
                style={{ backgroundColor: `${C.mint}22`, borderColor: `${C.sage}22` }}
              >
                <h4
                  className="font-semibold mb-2 text-sm uppercase"
                  style={{ color: C.sage }}
                >
                  Deskripsi Produk
                </h4>
                <p className="text-sm leading-relaxed" style={{ color: C.forest }}>
                  {jobDetail.productDescription}
                </p>
              </div>
            )}
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
