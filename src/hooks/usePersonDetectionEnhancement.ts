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
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  capturedImage: string;
  enhanced: boolean;
}

export const usePersonDetectionEnhancement = () => {
  const [detections, setDetections] = useState<PersonDetection[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, PersonDetection>>(new Map());
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  
  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize canvas for image capture
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    canvasRef.current = canvas;
  }, []);

  // Load AI model
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('🤖 Loading Person Detection AI Model...');
        setIsModelLoading(true);
        
        await tf.setBackend('webgl');
        await tf.ready();
        
        const model = await cocoSsd.load({
          base: 'mobilenet_v2'
        });
        
        modelRef.current = model;
        setModelReady(true);
        setIsModelLoading(false);
        
        console.log('✅ AI Model Ready - Person Detection Active');
      } catch (error) {
        console.error('❌ Failed to load AI model:', error);
        setIsModelLoading(false);
      }
    };

    loadModel();
  }, []);

  // Capture person image from video
  const capturePersonImage = useCallback((videoElement: HTMLVideoElement, bbox: any): string => {
    if (!canvasRef.current) return '';

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Set canvas size to match video
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    // Draw full video frame
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    // Create enhanced crop of person
    const cropCanvas = document.createElement('canvas');
    const cropCtx = cropCanvas.getContext('2d');
    if (!cropCtx) return '';

    // Add padding around person
    const padding = 50;
    const cropX = Math.max(0, bbox[0] - padding);
    const cropY = Math.max(0, bbox[1] - padding);
    const cropWidth = Math.min(canvas.width - cropX, bbox[2] + padding * 2);
    const cropHeight = Math.min(canvas.height - cropY, bbox[3] + padding * 2);

    cropCanvas.width = cropWidth;
    cropCanvas.height = cropHeight;

    // Draw cropped and enhanced person
    cropCtx.drawImage(canvas, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

    // Apply enhancement filters
    cropCtx.filter = 'brightness(1.2) contrast(1.3) saturate(1.2)';
    cropCtx.drawImage(cropCanvas, 0, 0);

    return cropCanvas.toDataURL('image/jpeg', 0.9);
  }, []);

  // Store detection data to Supabase
  const storeDetectionData = useCallback(async (detection: PersonDetection) => {
    try {
      // Here you would normally save to Supabase
      // For demo, we'll store in localStorage
      const existingData = JSON.parse(localStorage.getItem('railway_detections') || '[]');
      existingData.unshift({
        ...detection,
        id: `detection_${Date.now()}`
      });
      
      // Keep only last 100 detections
      localStorage.setItem('railway_detections', JSON.stringify(existingData.slice(0, 100)));
      
      console.log('💾 Detection data stored:', detection.cameraName, detection.timestamp);
    } catch (error) {
      console.error('❌ Failed to store detection data:', error);
    }
  }, []);

  // Play alert beep sound
  const playAlertBeep = useCallback(() => {
    // Create enhanced beep sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  }, []);

  // Detect persons in video
  const detectPersons = useCallback(async (videoElement: HTMLVideoElement, cameraId: string, cameraName: string, location: string) => {
    if (!modelRef.current || !videoElement || videoElement.readyState < 2) {
      console.log('❌ Detection failed:', { model: !!modelRef.current, video: !!videoElement, readyState: videoElement?.readyState });
      return;
    }

    try {
      console.log('🔍 Running detection on video...');
      const predictions = await modelRef.current.detect(videoElement);
      console.log('📊 All predictions:', predictions);
      
      // Filter for persons only with low confidence for maximum detection
      const personPredictions = predictions.filter(prediction => 
        prediction.class === 'person' && prediction.score > 0.3
      );
      
      console.log('👤 Person predictions:', personPredictions);

      if (personPredictions.length > 0) {
        const bestPerson = personPredictions.reduce((best, current) => 
          current.score > best.score ? current : best
        );

        // Capture enhanced image
        const capturedImage = capturePersonImage(videoElement, bestPerson.bbox);

        const detection: PersonDetection = {
          id: `person_${cameraId}_${Date.now()}`,
          cameraId,
          cameraName,
          timestamp: new Date(),
          location,
          confidence: Math.round(bestPerson.score * 100),
          boundingBox: {
            x: bestPerson.bbox[0],
            y: bestPerson.bbox[1],
            width: bestPerson.bbox[2],
            height: bestPerson.bbox[3]
          },
          capturedImage,
          enhanced: true
        };

        // Update active detections
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(cameraId, detection);
          return newMap;
        });

        // Add to detections history
        setDetections(prev => [detection, ...prev.slice(0, 49)]);

        // Store data
        await storeDetectionData(detection);

        // Play alert beep
        playAlertBeep();

        console.log(`🚨 PERSON DETECTED & ENHANCED: ${cameraName} at ${detection.timestamp.toLocaleTimeString()}`);
        alert(`🚨 PERSON DETECTED! Confidence: ${detection.confidence}%`);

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
      console.error('❌ Person detection error:', error);
    }
  }, [capturePersonImage, storeDetectionData, playAlertBeep]);

  // Start detection system
  const startDetection = useCallback((cameras: any[]) => {
    if (!modelReady) {
      console.log('⏳ AI Model not ready yet...');
      return;
    }

    setIsDetecting(true);
    
    // Run detection every 500ms for maximum responsiveness
    detectionIntervalRef.current = setInterval(() => {
      cameras.forEach(camera => {
        const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
        console.log('🎥 Video element found:', !!videoElement, 'Ready state:', videoElement?.readyState);
        if (videoElement && videoElement.readyState >= 2) {
          detectPersons(videoElement, camera.id, camera.name, camera.location);
        } else {
          console.log('⏳ Video not ready yet...');
        }
      });
    }, 500);
    
    console.log('🚀 Person Detection & Enhancement System Started');
  }, [modelReady, detectPersons]);

  // Stop detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    setActiveDetections(new Map());
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    
    console.log('🛑 Detection system stopped');
  }, []);

  // Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // Manual detection trigger
  const triggerManualDetection = useCallback((camera: any) => {
    if (!modelReady) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (videoElement && videoElement.readyState >= 2) {
      detectPersons(videoElement, camera.id, camera.name, camera.location);
      console.log(`🔍 Manual detection triggered for ${camera.name}`);
    }
  }, [modelReady, detectPersons]);

  // Get stored detections
  const getStoredDetections = useCallback(() => {
    try {
      return JSON.parse(localStorage.getItem('railway_detections') || '[]');
    } catch {
      return [];
    }
  }, []);

  return {
    detections,
    activeDetections,
    isModelLoading,
    modelReady,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection,
    getStoredDetections
  };
};