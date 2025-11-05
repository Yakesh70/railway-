import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, Grid3x3, Shield, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Alert } from '@/types/camera';

interface DashboardHeaderProps {
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  alerts: Alert[];
  activeAlerts: number;
  totalCameras: number;
}

const DashboardHeader = ({
  gridSize,
  onGridSizeChange,
  alerts,
  activeAlerts,
  totalCameras,
}: DashboardHeaderProps) => {
  const handleDownloadLogs = () => {
    const data = alerts.map((alert) => ({
      'Camera Name': alert.cameraName,
      Location: alert.location,
      'Anomaly Type': alert.anomaly.type,
      Description: alert.anomaly.description,
      Severity: alert.anomaly.severity,
      Timestamp: alert.timestamp.toLocaleString(),
      Acknowledged: alert.acknowledged ? 'Yes' : 'No',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Alert Logs');
    XLSX.writeFile(wb, `cctv-alerts-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="bg-card border-b border-border p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              AI Security Surveillance
            </h1>
            <p className="text-sm text-muted-foreground">
              Real-time monitoring system
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={gridSize.toString()}
            onValueChange={(value) => onGridSizeChange(parseInt(value))}
          >
            <SelectTrigger className="w-[140px]">
              <Grid3x3 className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2x2 Grid</SelectItem>
              <SelectItem value="3">3x3 Grid</SelectItem>
              <SelectItem value="4">4x4 Grid</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleDownloadLogs} variant="secondary" className="gap-2">
            <Download className="w-4 h-4" />
            Export Logs
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-secondary/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Total Cameras
              </p>
              <p className="text-2xl font-bold mt-1">{totalCameras}</p>
            </div>
            <Shield className="w-8 h-8 text-primary opacity-50" />
          </div>
        </div>

        <div className="bg-secondary/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Active Alerts
              </p>
              <p className="text-2xl font-bold mt-1 text-destructive">{activeAlerts}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-destructive opacity-50" />
          </div>
        </div>

        <div className="bg-secondary/50 rounded-lg p-3 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                System Status
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-success text-success-foreground">
                  OPERATIONAL
                </Badge>
              </div>
            </div>
            <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
