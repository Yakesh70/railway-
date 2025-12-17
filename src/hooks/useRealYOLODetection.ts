import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

interface PersonDetection {
  id: string;
  cameraId: string;
  cameraName: string;
  timestamp: Date;
  location: string;
  confidence: number;
  capturedImage: string;
  enhanced: boolean;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export const useRealYOLODetection = () => {
  const [detections, setDetections] = useState<PersonDetection[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, PersonDetection>>(new Map());
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  
  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvasRef.current = canvas;
  }, []);

  // Load YOLO model
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('🤖 Loading YOLO (COCO-SSD) Model...');
        setIsModelLoading(true);
        
        await tf.setBackend('webgl');
        await tf.ready();
        
        const model = await cocoSsd.load({
          base: 'mobilenet_v2'
        });
        
        modelRef.current = model;
        setModelReady(true);
        setIsModelLoading(false);
        
        console.log('✅ YOLO Model Loaded Successfully');
      } catch (error) {
        console.error('❌ Failed to load YOLO model:', error);
        setIsModelLoading(false);
        setModelReady(false);
      }
    };

    loadModel();
  }, []);

  // Capture enhanced image
  const captureEnhancedImage = useCallback((videoElement: HTMLVideoElement, bbox: number[]): string => {
    if (!canvasRef.current) return '';

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;

    // Draw full frame
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    // Create enhanced crop
    const cropCanvas = document.createElement('canvas');
    const cropCtx = cropCanvas.getContext('2d');
    if (!cropCtx) return '';

    const padding = 50;
    const cropX = Math.max(0, bbox[0] - padding);
    const cropY = Math.max(0, bbox[1] - padding);
    const cropWidth = Math.min(canvas.width - cropX, bbox[2] + padding * 2);
    const cropHeight = Math.min(canvas.height - cropY, bbox[3] + padding * 2);

    cropCanvas.width = cropWidth;
    cropCanvas.height = cropHeight;

    // Draw and enhance
    cropCtx.drawImage(canvas, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
    cropCtx.filter = 'brightness(1.3) contrast(1.4) saturate(1.2)';
    cropCtx.drawImage(cropCanvas, 0, 0);

    return cropCanvas.toDataURL('image/jpeg', 0.9);
  }, []);

  // Play beep
  const playBeep = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Audio error:', error);
    }
  }, []);

  // Real YOLO detection
  const detectPersons = useCallback(async (cameraId: string, cameraName: string, location: string) => {
    if (!modelRef.current) {
      console.log('❌ Model not ready');
      return;
    }

    // Find video element
    let videoElement = document.querySelector(`[data-camera-id="${cameraId}"] video`) as HTMLVideoElement;
    if (!videoElement) {
      videoElement = document.querySelector('video') as HTMLVideoElement;
    }

    if (!videoElement || videoElement.readyState < 2) {
      console.log('❌ Video not ready');
      return;
    }

    try {
      console.log('🔍 Running YOLO detection...');
      
      // Run YOLO detection with maxNumBoxes for better detection
      const predictions = await modelRef.current.detect(videoElement, 20);
      console.log('📊 All predictions:', predictions);

      // Filter for persons with lower threshold for better detection
      const personPredictions = predictions.filter(pred => 
        pred.class === 'person' && pred.score > 0.2
      );

      console.log('👤 Person predictions:', personPredictions);

      if (personPredictions.length > 0) {
        // Get best detection
        const bestPerson = personPredictions.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        console.log('🎯 Best person detection:', bestPerson);

        // Capture enhanced image
        const capturedImage = captureEnhancedImage(videoElement, bestPerson.bbox);

        const detection: PersonDetection = {
          id: `yolo_${cameraId}_${Date.now()}`,
          cameraId,
          cameraName,
          timestamp: new Date(),
          location,
          confidence: Math.round(bestPerson.score * 100),
          capturedImage,
          enhanced: true,
          boundingBox: {
            x: bestPerson.bbox[0],
            y: bestPerson.bbox[1],
            width: bestPerson.bbox[2],
            height: bestPerson.bbox[3]
          }
        };

        // Update active detections
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(cameraId, detection);
          return newMap;
        });

        // Add to history
        setDetections(prev => [detection, ...prev.slice(0, 49)]);

        // Play beep
        playBeep();

        // Show alert
        alert(`🚨 PERSON DETECTED BY YOLO!\nConfidence: ${detection.confidence}%\nLocation: ${location}\nTime: ${detection.timestamp.toLocaleTimeString()}`);

        console.log('✅ YOLO Detection Complete:', detection);

        // Store in localStorage
        const existingData = JSON.parse(localStorage.getItem('railway_detections') || '[]');
        existingData.unshift(detection);
        localStorage.setItem('railway_detections', JSON.stringify(existingData.slice(0, 100)));

        // Remove from active after 8 seconds
        setTimeout(() => {
          setActiveDetections(prev => {
            const newMap = new Map(prev);
            newMap.delete(cameraId);
            return newMap;
          });
        }, 8000);

      } else {
        console.log('❌ No persons detected in this frame');
      }
    } catch (error) {
      console.error('❌ YOLO detection error:', error);
    }
  }, [captureEnhancedImage, playBeep]);

  // Start auto-detection
  const startDetection = useCallback((cameras: any[]) => {
    if (!modelReady) {
      console.log('⏳ YOLO model not ready yet...');
      return;
    }

    setIsDetecting(true);
    
    // Auto-detect every 1.5 seconds for better responsiveness
    detectionIntervalRef.current = setInterval(() => {
      const camera = cameras[0];
      if (camera) {
        detectPersons(camera.id, camera.name, camera.location);
      }
    }, 1500);
    
    console.log('🚀 YOLO Auto-detection started (every 1.5 seconds with enhanced accuracy)');
  }, [modelReady, detectPersons]);

  // Stop detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    console.log('🛑 YOLO detection stopped');
  }, []);

  // Get active detection
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  return {
    detections,
    activeDetections,
    isModelLoading,
    modelReady,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection: detectPersons,
    getStoredDetections: () => JSON.parse(localStorage.getItem('railway_detections') || '[]')
  };
};