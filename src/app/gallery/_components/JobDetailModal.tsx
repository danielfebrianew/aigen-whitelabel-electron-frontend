import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { VideoCard } from "./VideoCard";
import { VideoJobDetail } from "@/types/gallery";
import { C } from "@/lib/colors";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface JobDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
  onDeleted: () => void;
}

export function JobDetailModal({ isOpen, onClose, jobId, onDeleted }: JobDetailModalProps) {
  const [jobDetail, setJobDetail] = useState<VideoJobDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDeleteBatch = async () => {
    if (!jobId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/gallery/jobs/${jobId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        onClose();
        onDeleted();
      } else {
        alert('Failed to delete batch. Please try again.');
      }
    } catch {
      alert('Failed to delete batch. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-4xl h-[90vh] flex flex-col rounded-2xl border overflow-hidden"
        style={{ backgroundColor: C.white, borderColor: `${C.sage}44` }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl" style={{ color: C.deepest }}>
            {isLoading ? "Loading..." : jobDetail?.productName}
          </DialogTitle>
          <DialogDescription style={{ color: C.sage }}>
            {jobId} &bull; {jobDetail?.targetCount} Videos
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: C.medium }} />
          </div>
        ) : (
          <ScrollArea className="flex-1 pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {jobDetail?.videos?.map((video: any) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>

            <div
              className="p-4 rounded-2xl mt-4 border"
              style={{ backgroundColor: `${C.mint}33`, borderColor: `${C.sage}22` }}
            >
              <h4
                className="font-semibold mb-2 text-sm uppercase"
                style={{ color: C.sage }}
              >
                Voiceover Script
              </h4>
              <p className="text-sm italic leading-relaxed" style={{ color: C.forest }}>
                &ldquo;{jobDetail?.script}&rdquo;
              </p>
            </div>

            <div className="mt-8 flex justify-end">
              <Button
                variant="destructive"
                size="sm"
                className="rounded-xl cursor-pointer"
                onClick={handleDeleteBatch}
                disabled={isDeleting}
              >
                {isDeleting
                  ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  : <Trash2 className="mr-2 h-4 w-4" />
                }
                Delete Batch
              </Button>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
