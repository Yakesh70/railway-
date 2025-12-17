import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useRealDetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const detectionIntervals = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Load TensorFlow model
  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsModelLoading(false);
        console.log('✅ AI Model loaded successfully');
      } catch (error) {
        console.error('❌ Failed to load AI model:', error);
        setIsModelLoading(false);
      }
    };
    loadModel();
  }, []);

  // Map detection targets to COCO-SSD classes
  const getCocoClasses = (targetObject: string): string[] => {
    switch(targetObject) {
      case 'car': return ['car'];
      case 'vehicle': return ['car', 'truck', 'bus'];
      case 'truck': return ['truck'];
      case 'bus': return ['bus'];
      case 'bike': return ['bicycle'];
      case 'motorcycle': return ['motorcycle'];
      case 'person':
      case 'human': return ['person'];
      default: return [targetObject];
    }
  };

  const detectObjects = useCallback(async (videoElement: HTMLVideoElement, camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;

    try {
      const predictions = await model.detect(videoElement);
      const targetClasses = getCocoClasses(camera.detectionPrompt.targetObject);
      
      // Find matching detections
      const matchingDetections = predictions.filter(prediction => 
        targetClasses.includes(prediction.class) && prediction.score > 0.6
      );

      if (matchingDetections.length > 0) {
        const bestDetection = matchingDetections.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        const event: DetectionEvent = {
          id: `${camera.id}-${Date.now()}`,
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

        // Add to active detections
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(camera.id, event);
          return newMap;
        });

        // Add to events history
        setDetectionEvents(prev => [event, ...prev.slice(0, 49)]);

        // Remove from active after 5 seconds
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(camera.id);
            return newMap;
          });
        }, 5000);

        console.log(`🎯 REAL DETECTION: ${bestDetection.class} (${Math.round(bestDetection.score * 100)}%) in ${camera.name}`);
      }
    } catch (error) {
      console.error('Detection error:', error);
    }
  }, [model]);

  const captureFrame = (videoElement: HTMLVideoElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoElement, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.8);
    }
    return '';
  };

  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!model) {
      console.log('⏳ Waiting for AI model to load...');
      return;
    }

    cameras.forEach(camera => {
      if (camera.detectionPrompt.isActive) {
        // Clear existing interval
        const existingInterval = detectionIntervals.current.get(camera.id);
        if (existingInterval) {
          clearInterval(existingInterval);
        }

        // Start detection every 2 seconds
        const interval = setInterval(() => {
          const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
          if (videoElement && videoElement.readyState >= 2) {
            detectObjects(videoElement, camera);
          }
        }, 2000);

        detectionIntervals.current.set(camera.id, interval);
        console.log(`🚀 Started real AI detection for ${camera.name}`);
      }
    });
  }, [model, detectObjects]);

  const stopDetection = useCallback(() => {
    detectionIntervals.current.forEach(interval => clearInterval(interval));
    detectionIntervals.current.clear();
    setActiveDetections(new Map());
  }, []);

  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  return {
    detectionEvents,
    startDetection,
    stopDetection,
    getActiveDetection,
    isModelLoading,
    modelReady: !!model
  };
};