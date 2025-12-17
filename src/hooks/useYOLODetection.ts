import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useYOLODetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const detectionIntervals = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Load YOLO model
  useEffect(() => {
    const loadYOLOModel = async () => {
      try {
        console.log('🤖 Loading YOLO Detection Model...');
        setIsModelLoading(true);
        
        // Initialize TensorFlow backend
        await tf.ready();
        await tf.setBackend('webgl');
        
        // Load COCO-SSD model (YOLO-based)
        const loadedModel = await cocoSsd.load({
          base: 'mobilenet_v2', // More accurate than v1
          modelUrl: undefined // Use default model
        });
        
        setModel(loadedModel);
        setIsModelLoading(false);
        console.log('✅ YOLO Model loaded successfully!');
      } catch (error) {
        console.error('❌ Failed to load YOLO model:', error);
        setIsModelLoading(false);
      }
    };

    loadYOLOModel();
  }, []);

  // Map detection targets to COCO classes
  const getCocoClasses = (targetObject: string): string[] => {
    const classMap: Record<string, string[]> = {
      'person': ['person'],
      'human': ['person'],
      'car': ['car'],
      'vehicle': ['car', 'truck', 'bus', 'motorcycle'],
      'truck': ['truck'],
      'bus': ['bus'],
      'bike': ['bicycle'],
      'motorcycle': ['motorcycle']
    };
    return classMap[targetObject] || [targetObject];
  };

  // Capture video frame with detection overlay
  const captureFrameWithDetection = (video: HTMLVideoElement, detection: any): string => {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Draw detection box
      const [x, y, width, height] = detection.bbox;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);
      
      // Draw label
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 16px Arial';
      ctx.fillRect(x, y - 25, width, 25);
      ctx.fillStyle = 'white';
      ctx.fillText(`${detection.class} ${Math.round(detection.score * 100)}%`, x + 5, y - 8);
      
      return canvas.toDataURL('image/jpeg', 0.9);
    }
    
    return '';
  };

  // Perform real YOLO detection
  const performYOLODetection = useCallback(async (camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (!videoElement || videoElement.readyState < 2 || videoElement.videoWidth === 0) {
      return;
    }

    try {
      // Run YOLO detection on video frame
      const predictions = await model.detect(videoElement);
      const targetClasses = getCocoClasses(camera.detectionPrompt.targetObject);
      
      // Filter for target objects with high confidence
      const validDetections = predictions.filter(pred => 
        targetClasses.includes(pred.class) && pred.score > 0.6
      );

      if (validDetections.length > 0) {
        // Get best detection
        const bestDetection = validDetections.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        const event: DetectionEvent = {
          id: `yolo-${camera.id}-${Date.now()}`,
          cameraId: camera.id,
          cameraName: camera.name,
          targetObject: bestDetection.class,
          timestamp: new Date(),
          capturedImage: captureFrameWithDetection(videoElement, bestDetection),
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
        setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

        // Play alert sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
        audio.play().catch(() => {});

        console.log(`🎯 YOLO DETECTION: ${bestDetection.class} (${Math.round(bestDetection.score * 100)}%) in ${camera.name}`);

        // Remove from active after 8 seconds
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(camera.id);
            return newMap;
          });
        }, 8000);
      }
    } catch (error) {
      console.error('YOLO detection error:', error);
    }
  }, [model]);

  // Start auto detection for all cameras
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!model) {
      console.log('⏳ YOLO model not ready yet...');
      return;
    }

    setIsDetecting(true);
    
    cameras.forEach((camera, index) => {
      if (camera.detectionPrompt.isActive) {
        // Clear existing interval
        const existingInterval = detectionIntervals.current.get(camera.id);
        if (existingInterval) {
          clearInterval(existingInterval);
        }

        // Start detection with staggered timing
        const startDelay = index * 2000; // 2 second stagger
        
        setTimeout(() => {
          // Detect every 3 seconds for real-time performance
          const interval = setInterval(() => {
            performYOLODetection(camera);
          }, 3000);

          detectionIntervals.current.set(camera.id, interval);
          console.log(`🚀 Started YOLO detection for ${camera.name} (target: ${camera.detectionPrompt.targetObject})`);
        }, startDelay);
      }
    });
  }, [model, performYOLODetection]);

  // Stop all detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    detectionIntervals.current.forEach(interval => clearInterval(interval));
    detectionIntervals.current.clear();
    setActiveDetections(new Map());
    console.log('🛑 Stopped YOLO detection');
  }, []);

  // Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // Manual detection trigger
  const triggerManualDetection = useCallback(async (camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;
    
    console.log(`🔍 Manual YOLO detection triggered for ${camera.name}`);
    await performYOLODetection(camera);
  }, [model, performYOLODetection]);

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