import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

interface VideoFeedProps {
  videoUrl: string;
  time: string;
  fps: number;
  bitrate: string;
  isAlert?: boolean;
  anomalyType?: string;
  confidence?: number;
  onClick?: () => void;
}

const VideoFeed = ({ videoUrl, time, fps, bitrate, isAlert, anomalyType, confidence, onClick }: VideoFeedProps) => {
  const [isBeeping, setIsBeeping] = useState(false);

  useEffect(() => {
    if (isAlert) {
      setIsBeeping(true);
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
      audio.play().catch(() => {});
      
      const timer = setTimeout(() => setIsBeeping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isAlert]);

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative aspect-video rounded-lg overflow-hidden cursor-pointer transition-all duration-300",
        "border-2",
        isAlert ? "border-destructive pulse-alert glow-alert" : "border-border"
      )}
    >
      {/* Video Player */}
      <video
        src={videoUrl}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Alert Overlay */}
      {isAlert && (
        <div className="absolute top-3 right-3">
          <div className="bg-destructive text-destructive-foreground px-4 py-2 rounded font-bold text-sm animate-pulse">
            ALERT
          </div>
        </div>
      )}

      {/* Bottom Info Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-background/90 backdrop-blur-sm px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs text-foreground font-medium">{time}</span>
          <span className="text-xs text-muted-foreground">FPS: {fps}</span>
          <span className="text-xs text-muted-foreground">Bitrate: {bitrate}</span>
        </div>
      </div>

      {/* Anomaly Label */}
      {isAlert && anomalyType && (
        <div className="absolute bottom-14 left-3 right-3 bg-destructive/90 backdrop-blur-sm px-3 py-2 rounded flex items-center justify-between">
          <span className="text-sm text-destructive-foreground font-semibold">
            Anomaly: {anomalyType}
          </span>
          {confidence && (
            <span className="text-sm text-destructive-foreground font-bold">
              {confidence}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoFeed;
