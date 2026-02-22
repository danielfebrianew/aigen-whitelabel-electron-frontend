import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const C = {
  deepest: '#051F20',
  forest: '#163832',
  medium: '#235347',
  sage: '#8EB69B',
  mint: '#DAF1DE',
  white: '#FFFFFF',
} as const;

export function VideoCard({ video }: { video: any }) {
  const handleDownload = () => {
    window.open(video.videoUrl, '_blank');
  };

  return (
    <Card
      className="overflow-hidden border rounded-2xl"
      style={{ backgroundColor: C.white, borderColor: `${C.sage}44` }}
    >
      <CardContent className="p-0 aspect-video" style={{ backgroundColor: C.deepest }}>
        <video
          src={video.videoUrl}
          controls
          className="w-full h-full"

        />
      </CardContent>
      <CardFooter className="p-3 flex justify-between items-center">
        <span className="text-xs font-medium" style={{ color: C.forest }}>
          Variation #{video.variationNumber}
        </span>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleDownload}
          className="cursor-pointer rounded-xl"
          style={{ color: C.medium }}
        >
          <Download className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
