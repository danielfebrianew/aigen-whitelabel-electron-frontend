import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, CalendarClock, Sparkles, CheckCircle2, Clock, XCircle } from "lucide-react";
import { ProJobSummary } from "@/types/gallery";
import { C } from "@/lib/colors";

interface ProJobCardProps {
  job: ProJobSummary;
  onClick: (jobId: string) => void;
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'success' || status === 'completed') {
    return (
      <Badge style={{ backgroundColor: C.medium, color: C.mint }}>
        <CheckCircle2 className="mr-1 h-3 w-3" />
        Done
      </Badge>
    );
  }
  if (status === 'fail' || status === 'failed') {
    return (
      <Badge style={{ backgroundColor: '#3b1010', color: '#fca5a5' }}>
        <XCircle className="mr-1 h-3 w-3" />
        Failed
      </Badge>
    );
  }
  return (
    <Badge style={{ backgroundColor: C.forest, color: C.sage }}>
      <Clock className="mr-1 h-3 w-3" />
      Processing
    </Badge>
  );
}

export function ProJobCard({ job, onClick }: ProJobCardProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    let s = dateString.replace(" ", "T");
    if (!s.endsWith("Z")) s += "Z";
    try {
      const d = new Date(s);
      if (isNaN(d.getTime())) return dateString;
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(d) + " WIB";
    } catch {
      return dateString;
    }
  };

  const videoCount = job.videoCount ?? 0;

  return (
    <Card
      className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg border rounded-2xl"
      style={{ borderColor: `${C.sage}44`, backgroundColor: C.white }}
      onClick={() => onClick(job.jobId)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full" style={{ backgroundColor: `${C.mint}33` }}>
        {job.thumbnailUrl ? (
          <img
            src={job.thumbnailUrl}
            alt={job.productName}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center" style={{ backgroundColor: `${C.mint}55` }}>
            <PlayCircle className="h-12 w-12" style={{ color: `${C.sage}88` }} />
          </div>
        )}

        {/* Pro badge */}
        <div
          className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
          style={{ backgroundColor: C.deepest, color: C.sage }}
        >
          <Sparkles className="h-2.5 w-2.5" />
          PRO
        </div>

        {/* Video count */}
        {videoCount > 0 && (
          <Badge
            className="absolute bottom-2 right-2 backdrop-blur-sm"
            style={{ backgroundColor: `${C.deepest}cc`, color: C.mint }}
          >
            {videoCount} {videoCount === 1 ? 'video' : 'videos'}
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <h3
          className="font-semibold leading-none tracking-tight truncate text-base"
          style={{ color: C.deepest }}
          title={job.productName}
        >
          {job.productName}
        </h3>
        <p className="text-xs mt-1 font-mono truncate" style={{ color: C.sage }}>
          {job.jobId}
        </p>
      </CardContent>

      <CardFooter className="px-4 pb-4 pt-0 flex justify-between items-center">
        <div className="flex items-center text-xs" style={{ color: C.sage }}>
          <CalendarClock className="mr-1 h-3 w-3" />
          {formatDate(job.createdAt)}
        </div>
        <StatusBadge status={job.status} />
      </CardFooter>
    </Card>
  );
}
