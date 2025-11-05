import { Alert } from '@/types/camera';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, MapPin, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertLogProps {
  alerts: Alert[];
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

const AlertLog = ({ alerts }: AlertLogProps) => {
  return (
    <div className="h-full flex flex-col bg-card rounded-lg border border-border">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          Alert Log
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {alerts.length} total alerts
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No alerts detected</p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "p-3 rounded-lg border transition-all duration-300",
                  alert.acknowledged
                    ? "bg-secondary/30 border-border opacity-60"
                    : "bg-secondary border-destructive/50 shadow-lg"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    <span className="font-semibold text-sm">{alert.cameraName}</span>
                  </div>
                  <Badge
                    className={cn(
                      "text-xs",
                      getSeverityColor(alert.anomaly.severity)
                    )}
                  >
                    {alert.anomaly.severity}
                  </Badge>
                </div>
                
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{alert.location}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{alert.timestamp.toLocaleString()}</span>
                  </div>
                  
                  <p className="text-foreground mt-2">
                    <span className="font-medium">{alert.anomaly.type}:</span>{' '}
                    {alert.anomaly.description}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default AlertLog;
