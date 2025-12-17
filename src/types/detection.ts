export interface DetectionPrompt {
  cameraId: string;
  targetObject: 'car' | 'human' | 'person' | 'vehicle' | 'bike' | 'motorcycle' | 'truck' | 'bus';
  isActive: boolean;
}

export interface DetectionEvent {
  id: string;
  cameraId: string;
  cameraName: string;
  targetObject: string;
  timestamp: Date;
  capturedImage: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface CameraConfig {
  id: string;
  name: string;
  videoUrl: string;
  detectionPrompt: DetectionPrompt;
  isLive: boolean;
}