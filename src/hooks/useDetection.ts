import { useState, useEffect, useCallback } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useDetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());

  const simulateDetection = useCallback((camera: CameraConfig) => {
    if (!camera.detectionPrompt.isActive) return;

    // More frequent detections: 5-15 seconds
    const randomDelay = Math.random() * 10000 + 5000;
    
    setTimeout(() => {
      // Create more realistic bounding boxes based on object type
      const getBoundingBox = (objectType: string) => {
        switch(objectType) {
          case 'car':
          case 'vehicle':
            return {
              x: Math.random() * 150 + 50,
              y: Math.random() * 100 + 80,
              width: 120 + Math.random() * 60,
              height: 80 + Math.random() * 40
            };
          case 'truck':
          case 'bus':
            return {
              x: Math.random() * 100 + 30,
              y: Math.random() * 80 + 60,
              width: 150 + Math.random() * 80,
              height: 100 + Math.random() * 60
            };
          case 'bike':
          case 'motorcycle':
            return {
              x: Math.random() * 200 + 80,
              y: Math.random() * 120 + 70,
              width: 60 + Math.random() * 40,
              height: 80 + Math.random() * 50
            };
          case 'person':
          case 'human':
            return {
              x: Math.random() * 200 + 100,
              y: Math.random() * 80 + 50,
              width: 40 + Math.random() * 30,
              height: 100 + Math.random() * 50
            };
          default:
            return {
              x: Math.random() * 200,
              y: Math.random() * 150,
              width: 80 + Math.random() * 40,
              height: 60 + Math.random() * 30
            };
        }
      };

      const event: DetectionEvent = {
        id: `${camera.id}-${Date.now()}`,
        cameraId: camera.id,
        cameraName: camera.name,
        targetObject: camera.detectionPrompt.targetObject,
        timestamp: new Date(),
        capturedImage: `data:image/svg+xml;base64,${btoa(`<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#1e293b;stop-opacity:1" /><stop offset="100%" style="stop-color:#0f172a;stop-opacity:1" /></linearGradient></defs><rect width="300" height="200" fill="url(#bg)"/><rect x="50" y="50" width="200" height="100" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="5,5"/><text x="150" y="110" text-anchor="middle" fill="#ef4444" font-family="Arial" font-size="14" font-weight="bold">${camera.detectionPrompt.targetObject.toUpperCase()} DETECTED</text><text x="150" y="130" text-anchor="middle" fill="#fbbf24" font-family="Arial" font-size="12">Camera ${camera.id} - ${new Date().toLocaleTimeString()}</text></svg>`)}`,
        confidence: Math.floor(Math.random() * 15) + 85,
        boundingBox: getBoundingBox(camera.detectionPrompt.targetObject)
      };

      // Add to active detections (stays for 8 seconds)
      setActiveDetections(prev => {
        const newMap = new Map(prev);
        newMap.set(camera.id, event);
        return newMap;
      });

      // Add to events history
      setDetectionEvents(prev => [event, ...prev.slice(0, 49)]);
      
      // Remove from active detections after 8 seconds
      setTimeout(() => {
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.delete(camera.id);
          return newMap;
        });
      }, 8000);
      
      // Continue simulation
      if (camera.detectionPrompt.isActive) {
        simulateDetection(camera);
      }
    }, randomDelay);
  }, []);

  const startDetection = useCallback((cameras: CameraConfig[]) => {
    setIsDetecting(true);
    cameras.forEach(camera => {
      if (camera.detectionPrompt.isActive) {
        simulateDetection(camera);
      }
    });
  }, [simulateDetection]);

  const stopDetection = useCallback(() => {
    setIsDetecting(false);
  }, []);

  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  return {
    detectionEvents,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection
  };
};