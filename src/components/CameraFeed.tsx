import { Camera } from '@/types/camera';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Video, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CameraFeedProps {
  camera: Camera;
  onClick: () => void;
}

const CameraFeed = ({ camera, onClick }: CameraFeedProps) => {
  const [isBeeping, setIsBeeping] = useState(false);

  useEffect(() => {
    if (camera.status === 'alert') {
      setIsBeeping(true);
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
      audio.play().catch(() => {});
      
      const timer = setTimeout(() => setIsBeeping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [camera.status]);

  const isAlert = camera.status === 'alert';

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative aspect-video rounded-lg overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02]",
        "bg-card border-2",
        isAlert ? "border-destructive pulse-alert glow-alert" : "border-border hover:border-primary/50"
      )}
    >
      {/* Camera Feed Placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary to-secondary/50 flex items-center justify-center">
        <Video className={cn(
          "w-12 h-12 transition-colors",
          isAlert ? "text-destructive" : "text-muted-foreground"
        )} />
      </div>

      {/* Alert Overlay */}
      {isAlert && (
        <div className="absolute inset-0 bg-destructive/10 backdrop-blur-[1px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 animate-pulse">
            <AlertTriangle className="w-8 h-8 text-destructive" />
            <span className="text-sm font-semibold text-destructive uppercase tracking-wide">
              Anomaly Detected
            </span>
          </div>
        </div>
      )}

      {/* Camera Info Overlay */}
      <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-background/90 to-transparent">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-sm text-foreground">{camera.name}</h3>
            <p className="text-xs text-muted-foreground">{camera.location}</p>
          </div>
          <Badge
            variant={isAlert ? "destructive" : "secondary"}
            className={cn(
              "text-xs font-medium",
              isAlert && "animate-pulse"
            )}
          >
            {isAlert ? 'ALERT' : 'ONLINE'}
          </Badge>
        </div>
      </div>

      {/* Alert Count Badge */}
      {isAlert && camera.anomalies.length > 0 && (
        <div className="absolute bottom-3 right-3 bg-destructive text-destructive-foreground rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm animate-pulse">
          {camera.anomalies.length}
        </div>
      )}

      {/* Recording Indicator */}
      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <div className={cn(
          "w-2 h-2 rounded-full",
          isAlert ? "bg-destructive animate-pulse" : "bg-success animate-pulse"
        )} />
        <span className="text-xs text-foreground/80 font-medium">REC</span>
      </div>
    </div>
  );
};

export default CameraFeed;
