import { useState, useEffect, useCallback, useRef } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export const useClientYOLODetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [serverConnected, setServerConnected] = useState(true);
  
  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const camerasRef = useRef<CameraConfig[]>([]);

  // Load COCO-SSD model
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('🔄 Loading COCO-SSD model...');
        setIsModelLoading(true);
        
        // Set TensorFlow backend
        await tf.setBackend('webgl');
        await tf.ready();
        
        // Load COCO-SSD model
        const model = await cocoSsd.load({
          base: 'mobilenet_v2'
        });
        
        modelRef.current = model;
        setModelReady(true);
        setIsModelLoading(false);
        setServerConnected(true);
        
        console.log('✅ COCO-SSD model loaded successfully');
      } catch (error) {
        console.error('❌ Failed to load COCO-SSD model:', error);
        setIsModelLoading(false);
        setModelReady(false);
      }
    };

    loadModel();
  }, []);

  // Object detection function
  const detectObjects = useCallback(async (videoElement: HTMLVideoElement, camera: CameraConfig) => {
    if (!modelRef.current || !camera.detectionPrompt.isActive) return;

    try {
      const predictions = await modelRef.current.detect(videoElement);
      
      // Filter predictions based on target object
      const targetPredictions = predictions.filter(prediction => {
        const className = prediction.class.toLowerCase();
        const target = camera.detectionPrompt.targetObject.toLowerCase();
        
        // Map common targets to COCO classes
        const targetMap: { [key: string]: string[] } = {
          'person': ['person'],
          'car': ['car'],
          'vehicle': ['car', 'truck', 'bus', 'motorcycle'],
          'bike': ['bicycle', 'motorcycle'],
          'truck': ['truck'],
          'bus': ['bus'],
          'motorcycle': ['motorcycle'],
          'bicycle': ['bicycle'],
          'animal': ['cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe'],
          'bag': ['backpack', 'handbag', 'suitcase'],
          'phone': ['cell phone'],
          'laptop': ['laptop'],
          'bottle': ['bottle'],
          'cup': ['cup'],
          'knife': ['knife'],
          'scissors': ['scissors']
        };

        const validClasses = targetMap[target] || [target];
        return validClasses.some(validClass => className.includes(validClass)) && prediction.score > 0.5;
      });

      if (targetPredictions.length > 0) {
        const bestPrediction = targetPredictions.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        const event: DetectionEvent = {
          id: `coco-${camera.id}-${Date.now()}`,
          cameraId: camera.id,
          cameraName: camera.name,
          targetObject: bestPrediction.class,
          timestamp: new Date(),
          confidence: Math.round(bestPrediction.score * 100),
          boundingBox: {
            x: bestPrediction.bbox[0],
            y: bestPrediction.bbox[1],
            width: bestPrediction.bbox[2],
            height: bestPrediction.bbox[3]
          }
        };

        // Update active detections
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(camera.id, event);
          return newMap;
        });

        // Add to events history
        setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

        console.log(`🎯 Detection: ${bestPrediction.class} (${Math.round(bestPrediction.score * 100)}%) in ${camera.name}`);

        // Play alert sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxAL');
        audio.play().catch(() => {});

        // Remove from active after 5 seconds
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(camera.id);
            return newMap;
          });
        }, 5000);
      }
    } catch (error) {
      console.error('❌ Detection error:', error);
    }
  }, []);

  // Run detection on all active cameras
  const runDetection = useCallback(() => {
    if (!modelReady || !isDetecting) return;

    camerasRef.current.forEach(camera => {
      if (!camera.detectionPrompt.isActive) return;

      const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
      if (videoElement && videoElement.readyState >= 2) {
        detectObjects(videoElement, camera);
      }
    });
  }, [modelReady, isDetecting, detectObjects]);

  // Start detection loop
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!modelReady) {
      console.log('⏳ Model not ready yet...');
      return;
    }

    camerasRef.current = cameras;
    setIsDetecting(true);
    
    // Run detection every 2 seconds
    detectionIntervalRef.current = setInterval(runDetection, 2000);
    
    console.log('🚀 Started client-side YOLO detection');
  }, [modelReady, runDetection]);

  // Stop detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    setActiveDetections(new Map());
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    
    console.log('🛑 Stopped YOLO detection');
  }, []);

  // Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // Manual detection trigger
  const triggerManualDetection = useCallback((camera: CameraConfig) => {
    if (!modelReady) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (videoElement && videoElement.readyState >= 2) {
      detectObjects(videoElement, camera);
      console.log(`🔍 Manual detection triggered for ${camera.name}`);
    }
  }, [modelReady, detectObjects]);

  // Update camera config
  const updateCameraConfig = useCallback((camera: CameraConfig) => {
    const index = camerasRef.current.findIndex(c => c.id === camera.id);
    if (index !== -1) {
      camerasRef.current[index] = camera;
    }
  }, []);

  return {
    detectionEvents,
    isModelLoading,
    modelReady,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection,
    serverConnected,
    updateCameraConfig
  };
};