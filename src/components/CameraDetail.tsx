import { Camera } from '@/types/camera';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, MapPin, Clock, Video } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CameraDetailProps {
  camera: Camera | null;
  open: boolean;
  onClose: () => void;
}

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'critical':
      return 'bg-destructive text-destructive-foreground';
    case 'high':
      return 'bg-warning text-warning-foreground';
    case 'medium':
      return 'bg-primary/50 text-primary-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const CameraDetail = ({ camera, open, onClose }: CameraDetailProps) => {
  if (!camera) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Video className="w-6 h-6 text-primary" />
              <div>
                <h2 className="text-xl font-bold">{camera.name}</h2>
                <p className="text-sm text-muted-foreground font-normal">
                  {camera.location}
                </p>
              </div>
            </div>
            <Badge
              variant={camera.status === 'alert' ? 'destructive' : 'secondary'}
              className="ml-4"
            >
              {camera.status === 'alert' ? 'ALERT' : 'ONLINE'}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Camera Feed with Anomaly Markers */}
          <div className="relative aspect-video bg-secondary rounded-lg overflow-hidden border-2 border-border">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary to-secondary/50 flex items-center justify-center">
              <Video className="w-20 h-20 text-muted-foreground" />
            </div>

            {/* Anomaly Detection Boxes */}
            {camera.anomalies.map((anomaly) => (
              <div
                key={anomaly.id}
                className="absolute border-2 border-destructive bg-destructive/20 animate-pulse"
                style={{
                  left: `${anomaly.coordinates.x}%`,
                  top: `${anomaly.coordinates.y}%`,
                  width: `${anomaly.coordinates.width}%`,
                  height: `${anomaly.coordinates.height}%`,
                }}
              >
                <div className="absolute -top-6 left-0 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-semibold whitespace-nowrap">
                  {anomaly.type}
                </div>
              </div>
            ))}
          </div>

          {/* Anomaly Details */}
          {camera.anomalies.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Detected Anomalies ({camera.anomalies.length})
              </h3>
              
              <ScrollArea className="h-[200px]">
                <div className="space-y-2 pr-4">
                  {camera.anomalies.map((anomaly) => (
                    <div
                      key={anomaly.id}
                      className="p-3 bg-secondary rounded-lg border border-destructive/30"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold text-sm">{anomaly.type}</span>
                        <Badge
                          className={cn(
                            "text-xs",
                            getSeverityColor(anomaly.severity)
                          )}
                        >
                          {anomaly.severity}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        {anomaly.description}
                      </p>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{anomaly.timestamp.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CameraDetail;
