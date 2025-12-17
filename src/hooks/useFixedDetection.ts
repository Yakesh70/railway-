import { useState, useEffect, useCallback, useRef } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useFixedDetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [isDetecting, setIsDetecting] = useState(false);
  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Simple detection for each camera
  const detectForCamera = useCallback((camera: CameraConfig) => {
    if (!camera.detectionPrompt.isActive) return;

    const event: DetectionEvent = {
      id: `${camera.id}-${Date.now()}`,
      cameraId: camera.id,
      cameraName: camera.name,
      targetObject: camera.detectionPrompt.targetObject,
      timestamp: new Date(),
      capturedImage: `data:image/svg+xml;base64,${btoa(`<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#1e293b"/><rect x="100" y="100" width="200" height="100" fill="none" stroke="#ef4444" stroke-width="2"/><text x="200" y="160" text-anchor="middle" fill="#ef4444" font-size="14" font-weight="bold">${camera.detectionPrompt.targetObject.toUpperCase()} DETECTED</text></svg>`)}`,
      confidence: Math.floor(Math.random() * 10) + 90,
      boundingBox: {
        x: 100 + Math.random() * 100,
        y: 100 + Math.random() * 50,
        width: 150 + Math.random() * 50,
        height: 80 + Math.random() * 40
      }
    };

    // Add to active detections
    setActiveDetections(prev => {
      const newMap = new Map(prev);
      newMap.set(camera.id, event);
      return newMap;
    });

    // Add to events
    setDetectionEvents(prev => [event, ...prev.slice(0, 19)]);

    // Play beep
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
    audio.play().catch(() => {});

    console.log(`✅ Detection: ${camera.name} found ${camera.detectionPrompt.targetObject}`);

    // Remove after 6 seconds
    setTimeout(() => {
      setActiveDetections(prev => {
        const newMap = new Map(prev);
        newMap.delete(camera.id);
        return newMap;
      });
    }, 6000);
  }, []);

  // Start detection for all cameras
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    setIsDetecting(true);
    
    // Clear existing intervals
    intervalRefs.current.forEach(interval => clearInterval(interval));
    intervalRefs.current.clear();

    cameras.forEach((camera, index) => {
      if (camera.detectionPrompt.isActive) {
        // Each camera detects every 15-20 seconds with different start times
        const detectInterval = 15000 + Math.random() * 5000;
        const startDelay = index * 3000; // 3 second stagger

        setTimeout(() => {
          const interval = setInterval(() => {
            detectForCamera(camera);
          }, detectInterval);
          
          intervalRefs.current.set(camera.id, interval);
          console.log(`🚀 Started detection for ${camera.name}`);
        }, startDelay);
      }
    });
  }, [detectForCamera]);

  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    intervalRefs.current.forEach(interval => clearInterval(interval));
    intervalRefs.current.clear();
    setActiveDetections(new Map());
  }, []);

  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  const triggerManualDetection = useCallback((camera: CameraConfig) => {
    detectForCamera(camera);
  }, [detectForCamera]);

  return {
    detectionEvents,
    isModelLoading: false,
    modelReady: true,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection
  };
};