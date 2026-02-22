import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Layers, CalendarClock } from "lucide-react";

const C = {
  deepest: '#051F20',
  forest: '#163832',
  medium: '#235347',
  sage: '#8EB69B',
  mint: '#DAF1DE',
  white: '#FFFFFF',
} as const;

interface JobCardProps {
  job: {
    id: string;
    jobId: string;
    productName: string;
    thumbnailUrl: string | null;
    videoCount: number;
    voiceGender: string;
    createdAt: string;
  };
  onClick: (jobId: string) => void;
}

export function JobCard({ job, onClick }: JobCardProps) {
  const formatWIB = (dateString: string) => {
    if (!dateString) return "-";

    let safeString = dateString.replace(" ", "T");

    if (!safeString.endsWith("Z")) {
      safeString += "Z";
    }

    try {
      const date = new Date(safeString);

      if (isNaN(date.getTime())) return dateString;

      return (
        new Intl.DateTimeFormat("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "Asia/Jakarta",
        }).format(date) + " WIB"
      );
    } catch {
      return dateString;
    }
  };

  return (
    <Card
      className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg border rounded-2xl"
      style={{ borderColor: `${C.sage}44`, backgroundColor: C.white }}
      onClick={() => onClick(job.jobId)}
    >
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

        <Badge
          className="absolute bottom-2 right-2 backdrop-blur-sm"
          style={{ backgroundColor: `${C.deepest}cc`, color: C.mint }}
        >
          <Layers className="mr-1 h-3 w-3" />
          {job.videoCount} Videos
        </Badge>
      </div>

      <CardContent className="p-4">
        <h3
          className="font-semibold leading-none tracking-tight truncate text-base"
          style={{ color: C.deepest }}
          title={job.productName}
        >
          {job.productName}
        </h3>
        <p className="text-xs mt-1 font-mono" style={{ color: C.sage }}>
          {job.jobId}
        </p>
      </CardContent>

      <CardFooter className="px-4 pb-4 pt-0 flex justify-between items-center">
        <div className="flex items-center text-xs" style={{ color: C.sage }}>
          <CalendarClock className="mr-1 h-3 w-3" />
          {formatWIB(job.createdAt)}
        </div>
        <Badge
          variant="secondary"
          className="capitalize text-[10px] h-5 px-2"
          style={{ backgroundColor: `${C.mint}`, color: C.medium }}
        >
          {job.voiceGender}
        </Badge>
      </CardFooter>
    </Card>
  );
}
