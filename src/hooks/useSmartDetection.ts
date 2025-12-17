import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useSmartDetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const detectionRefs = useRef<Map<string, { interval: NodeJS.Timeout; lastDetection: number }>>(new Map());

  // Load AI Model
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('🤖 Loading AI Detection Model...');
        await tf.ready();
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsModelLoading(false);
        console.log('✅ AI Model Ready!');
      } catch (error) {
        console.error('❌ Model Load Failed:', error);
        setIsModelLoading(false);
      }
    };
    loadModel();
  }, []);

  // Map target objects to COCO classes
  const getTargetClasses = (target: string): string[] => {
    const mapping: Record<string, string[]> = {
      'person': ['person'],
      'human': ['person'],
      'car': ['car'],
      'vehicle': ['car', 'truck', 'bus'],
      'truck': ['truck'],
      'bus': ['bus'],
      'bike': ['bicycle'],
      'motorcycle': ['motorcycle']
    };
    return mapping[target] || [target];
  };

  // Capture video frame
  const captureFrame = (video: HTMLVideoElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    
    if (ctx && video.videoWidth > 0) {
      ctx.drawImage(video, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.8);
    }
    return '';
  };

  // Perform detection on video
  const performDetection = useCallback(async (camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (!videoElement || videoElement.readyState < 2 || videoElement.videoWidth === 0) {
      return;
    }

    try {
      const predictions = await model.detect(videoElement);
      const targetClasses = getTargetClasses(camera.detectionPrompt.targetObject);
      
      // Filter predictions for target objects with good confidence
      const validDetections = predictions.filter(pred => 
        targetClasses.includes(pred.class) && pred.score > 0.7
      );

      const detectionRef = detectionRefs.current.get(camera.id);
      const now = Date.now();
      
      if (validDetections.length > 0) {
        // Prevent duplicate detections within 8 seconds
        if (detectionRef && (now - detectionRef.lastDetection) < 8000) {
          return;
        }

        const bestDetection = validDetections.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        const event: DetectionEvent = {
          id: `ai-${camera.id}-${now}`,
          cameraId: camera.id,
          cameraName: camera.name,
          targetObject: bestDetection.class,
          timestamp: new Date(),
          capturedImage: captureFrame(videoElement),
          confidence: Math.round(bestDetection.score * 100),
          boundingBox: {
            x: bestDetection.bbox[0],
            y: bestDetection.bbox[1], 
            width: bestDetection.bbox[2],
            height: bestDetection.bbox[3]
          }
        };

        // Update last detection time
        if (detectionRef) {
          detectionRef.lastDetection = now;
        }

        // Add to active detections (lasts 6 seconds)
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(camera.id, event);
          return newMap;
        });

        // Add to history
        setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

        // Play alert sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
        audio.play().catch(() => {});

        console.log(`🎯 DETECTED: ${bestDetection.class} (${Math.round(bestDetection.score * 100)}%) in ${camera.name}`);

        // Remove from active after 6 seconds
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(camera.id);
            return newMap;
          });
        }, 6000);
      }
    } catch (error) {
      console.error('Detection error:', error);
    }
  }, [model]);

  // Start detection for cameras
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!model) {
      console.log('⏳ Model not ready yet...');
      return;
    }

    setIsDetecting(true);
    
    cameras.forEach(camera => {
      if (camera.detectionPrompt.isActive) {
        // Clear existing detection
        const existing = detectionRefs.current.get(camera.id);
        if (existing) {
          clearInterval(existing.interval);
        }

        // Start new detection every 3 seconds
        const interval = setInterval(() => {
          performDetection(camera);
        }, 3000);

        detectionRefs.current.set(camera.id, {
          interval,
          lastDetection: 0
        });

        console.log(`🚀 Started detection for ${camera.name} (target: ${camera.detectionPrompt.targetObject})`);
      }
    });
  }, [model, performDetection]);

  // Stop all detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    detectionRefs.current.forEach(({ interval }) => clearInterval(interval));
    detectionRefs.current.clear();
    setActiveDetections(new Map());
    console.log('🛑 Stopped all detection');
  }, []);

  // Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // Manual detection trigger
  const triggerManualDetection = useCallback((camera: CameraConfig) => {
    if (!camera.detectionPrompt.isActive) return;

    const event: DetectionEvent = {
      id: `manual-${camera.id}-${Date.now()}`,
      cameraId: camera.id,
      cameraName: camera.name,
      targetObject: camera.detectionPrompt.targetObject,
      timestamp: new Date(),
      capturedImage: `data:image/svg+xml;base64,${btoa(`<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#1e293b"/><rect x="75" y="75" width="150" height="50" fill="none" stroke="#ef4444" stroke-width="2"/><text x="150" y="105" text-anchor="middle" fill="#ef4444" font-size="12" font-weight="bold">MANUAL ${camera.detectionPrompt.targetObject.toUpperCase()}</text></svg>`)}`,
      confidence: 95,
      boundingBox: {
        x: 75,
        y: 75,
        width: 150,
        height: 50
      }
    };

    setActiveDetections(prev => {
      const newMap = new Map(prev);
      newMap.set(camera.id, event);
      return newMap;
    });

    setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

    // Play sound
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
    audio.play().catch(() => {});

    // Remove after 6 seconds
    setTimeout(() => {
      setActiveDetections(prev => {
        const newMap = new Map(prev);
        newMap.delete(camera.id);
        return newMap;
      });
    }, 6000);
  }, []);

  return {
    detectionEvents,
    isModelLoading,
    modelReady: !!model,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection
  };
};