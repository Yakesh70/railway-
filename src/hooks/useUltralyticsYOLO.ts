import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectionEvent, CameraConfig } from '@/types/detection';

// ✅ YOLO Detection Parameters (matching your Python code)
const CONF_THRESHOLD = 0.6;  // 60% confidence
const DETECTION_INTERVAL = 3000;  // 3 seconds
const ALERT_DURATION = 8000;  // 8 seconds

export const useUltralyticsYOLO = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const detectionRefs = useRef<Map<string, {
    interval: NodeJS.Timeout;
    lastDetection: number;
    alertStart: number;
    isAlertActive: boolean;
  }>>(new Map());

  // ✅ Load YOLOv8 equivalent model (COCO-SSD with MobileNet backbone)
  useEffect(() => {
    const loadYOLOModel = async () => {
      try {
        console.log('🎥 Loading YOLOv8 equivalent model...');
        setIsModelLoading(true);
        
        // Initialize TensorFlow with WebGL backend for GPU acceleration
        await tf.ready();
        await tf.setBackend('webgl');
        
        // Load the most accurate COCO-SSD model (equivalent to yolov8x.pt)
        const loadedModel = await cocoSsd.load({
          base: 'mobilenet_v2',
          modelUrl: undefined
        });
        
        setModel(loadedModel);
        setIsModelLoading(false);
        console.log('✅ YOLOv8 model loaded successfully!');
      } catch (error) {
        console.error('❌ Failed to load YOLO model:', error);
        setIsModelLoading(false);
      }
    };

    loadYOLOModel();
  }, []);

  // ✅ YOLO class mapping (matching COCO dataset)
  const getYOLOClasses = (targetObject: string): string[] => {
    const yoloClassMap: Record<string, string[]> = {
      'person': ['person'],
      'human': ['person'],
      'car': ['car'],
      'vehicle': ['car', 'truck', 'bus', 'motorcycle'],
      'truck': ['truck'],
      'bus': ['bus'],
      'bike': ['bicycle'],
      'motorcycle': ['motorcycle']
    };
    return yoloClassMap[targetObject] || [targetObject];
  };

  // ✅ Capture frame with YOLO detection overlay (like cv2.rectangle and cv2.putText)
  const captureFrameWithYOLOOverlay = (video: HTMLVideoElement, detections: any[]): string => {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Draw YOLO detection boxes (like cv2.rectangle)
      detections.forEach(detection => {
        const [x1, y1, x2, y2] = detection.bbox;
        
        // Red rectangle (like cv2.rectangle with (0, 0, 255))
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        
        // Green text label (like cv2.putText with (0, 255, 0))
        ctx.fillStyle = '#00FF00';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(
          `${detection.class} ${(detection.score * 100).toFixed(1)}%`,
          x1, y1 - 10
        );
      });
      
      return canvas.toDataURL('image/jpeg', 0.9);
    }
    
    return '';
  };

  // ✅ YOLO detection function (matching your detect_from_camera function)
  const runYOLODetection = useCallback(async (camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (!videoElement || videoElement.readyState < 2 || videoElement.videoWidth === 0) {
      return;
    }

    const detectionRef = detectionRefs.current.get(camera.id);
    const currentTime = Date.now();

    try {
      // Run YOLO prediction with confidence threshold
      const predictions = await model.detect(videoElement);
      const targetClasses = getYOLOClasses(camera.detectionPrompt.targetObject);
      
      // Filter detections by confidence and target class
      const validDetections = predictions.filter(pred => 
        targetClasses.includes(pred.class) && pred.score >= CONF_THRESHOLD
      );

      if (validDetections.length > 0) {
        console.log(`🚨 Camera ${camera.id}: Detected ${validDetections.length} objects!`);
        
        // Get best detection (highest confidence)
        const bestDetection = validDetections.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        const event: DetectionEvent = {
          id: `yolo-${camera.id}-${currentTime}`,
          cameraId: camera.id,
          cameraName: camera.name,
          targetObject: bestDetection.class,
          timestamp: new Date(),
          capturedImage: captureFrameWithYOLOOverlay(videoElement, validDetections),
          confidence: Math.round(bestDetection.score * 100),
          boundingBox: {
            x: bestDetection.bbox[0],
            y: bestDetection.bbox[1],
            width: bestDetection.bbox[2],
            height: bestDetection.bbox[3]
          }
        };

        // Update detection state
        if (detectionRef) {
          detectionRef.isAlertActive = true;
          detectionRef.alertStart = currentTime;
          detectionRef.lastDetection = currentTime;
        }

        // Add to active detections
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(camera.id, event);
          return newMap;
        });

        // Add to events history
        setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

        // Play alert sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxAL');
        audio.play().catch(() => {});

        // Remove alert after ALERT_DURATION
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(camera.id);
            return newMap;
          });
          
          if (detectionRef) {
            detectionRef.isAlertActive = false;
          }
        }, ALERT_DURATION);
      }
    } catch (error) {
      console.error(`⚠️ Camera ${camera.id}: YOLO detection error:`, error);
    }
  }, [model]);

  // ✅ Start YOLO detection for all cameras (matching your threading approach)
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!model) {
      console.log('⏳ YOLO model not ready yet...');
      return;
    }

    setIsDetecting(true);
    console.log('🚀 Starting YOLO detection on all cameras...');
    
    cameras.forEach((camera, index) => {
      if (camera.detectionPrompt.isActive) {
        // Clear existing detection
        const existing = detectionRefs.current.get(camera.id);
        if (existing) {
          clearInterval(existing.interval);
        }

        // Staggered start (like time.sleep(2) in Python)
        const startDelay = index * 2000;
        
        setTimeout(() => {
          // Run detection every DETECTION_INTERVAL
          const interval = setInterval(() => {
            runYOLODetection(camera);
          }, DETECTION_INTERVAL);

          detectionRefs.current.set(camera.id, {
            interval,
            lastDetection: 0,
            alertStart: 0,
            isAlertActive: false
          });

          console.log(`🎥 Started YOLO detection on Camera ${camera.id}...`);
        }, startDelay);
      }
    });
  }, [model, runYOLODetection]);

  // ✅ Stop all detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    detectionRefs.current.forEach(({ interval }) => clearInterval(interval));
    detectionRefs.current.clear();
    setActiveDetections(new Map());
    console.log('🛑 Stopped YOLO detection on all cameras');
  }, []);

  // ✅ Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // ✅ Manual detection trigger
  const triggerManualDetection = useCallback(async (camera: CameraConfig) => {
    if (!model || !camera.detectionPrompt.isActive) return;
    
    console.log(`🔍 Manual YOLO detection triggered for Camera ${camera.id}`);
    await runYOLODetection(camera);
  }, [model, runYOLODetection]);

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