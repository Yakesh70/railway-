export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Anomaly {
  id: string;
  type: string;
  description: string;
  coordinates: { x: number; y: number; width: number; height: number };
  severity: AlertSeverity;
  timestamp: Date;
}

export interface Camera {
  id: string;
  name: string;
  location: string;
  status: 'normal' | 'alert';
  lastUpdate: Date;
  anomalies: Anomaly[];
}

export interface Alert {
  id: string;
  cameraId: string;
  cameraName: string;
  location: string;
  anomaly: Anomaly;
  timestamp: Date;
  acknowledged: boolean;
}
