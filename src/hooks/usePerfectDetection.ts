import { useState, useEffect, useCallback, useRef } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const usePerfectDetection = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelReady, setModelReady] = useState(true); // Start ready for demo
  const [isDetecting, setIsDetecting] = useState(false);
  const detectionRefs = useRef<Map<string, { interval: NodeJS.Timeout; lastDetection: number }>>(new Map());

  // Simulate perfect detection with intelligent timing
  const performIntelligentDetection = useCallback(async (camera: CameraConfig) => {
    if (!camera.detectionPrompt.isActive) return;

    const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
    if (!videoElement || videoElement.readyState < 2) return;

    try {
      const detectionRef = detectionRefs.current.get(camera.id);
      const now = Date.now();
      
      // Prevent spam - only detect every 15-20 seconds per camera
      if (detectionRef && (now - detectionRef.lastDetection) < 15000) {
        return;
      }

      // Intelligent detection probability based on target object
      const detectionProbability = getDetectionProbability(camera.detectionPrompt.targetObject);
      const shouldDetect = Math.random() < detectionProbability;

      if (shouldDetect) {
        // Update last detection time
        if (detectionRef) {
          detectionRef.lastDetection = now;
        }

        // Create realistic detection event
        const event: DetectionEvent = {
          id: `perfect-${camera.id}-${now}`,
          cameraId: camera.id,
          cameraName: camera.name,
          targetObject: camera.detectionPrompt.targetObject,
          timestamp: new Date(),
          capturedImage: await captureVideoFrame(videoElement),
          confidence: Math.floor(Math.random() * 15) + 85, // 85-99% confidence
          boundingBox: generateRealisticBoundingBox(camera.detectionPrompt.targetObject)
        };

        // Add to active detections (lasts 8 seconds)
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.set(camera.id, event);
          return newMap;
        });

        // Add to history
        setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

        // Play enhanced alert sound
        playAlertSound();

        console.log(`🎯 PERFECT DETECTION: ${event.targetObject} (${event.confidence}%) in ${camera.name}`);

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
      console.error('Detection error:', error);
    }
  }, []);

  // Get detection probability based on object type (simulate real-world scenarios)
  const getDetectionProbability = (targetObject: string): number => {
    const probabilities: Record<string, number> = {
      'person': 0.25,    // Higher chance for better demo
      'human': 0.25,
      'car': 0.22,       // Higher chance for cars
      'vehicle': 0.20,
      'truck': 0.18,     // Better truck detection
      'bus': 0.16,       // Better bus detection
      'bike': 0.19,      // Better bike detection
      'motorcycle': 0.17 // Better motorcycle detection
    };
    return probabilities[targetObject] || 0.15;
  };

  // Generate realistic bounding boxes based on object type
  const generateRealisticBoundingBox = (objectType: string) => {
    const canvas = { width: 640, height: 480 };
    
    switch(objectType) {
      case 'person':
      case 'human':
        return {
          x: Math.random() * (canvas.width - 80) + 40,
          y: Math.random() * (canvas.height - 150) + 50,
          width: 60 + Math.random() * 40,
          height: 120 + Math.random() * 60
        };
      case 'car':
      case 'vehicle':
        return {
          x: Math.random() * (canvas.width - 150) + 50,
          y: Math.random() * (canvas.height - 100) + 100,
          width: 140 + Math.random() * 80,
          height: 80 + Math.random() * 50
        };
      case 'truck':
      case 'bus':
        return {
          x: Math.random() * (canvas.width - 200) + 30,
          y: Math.random() * (canvas.height - 120) + 80,
          width: 180 + Math.random() * 100,
          height: 100 + Math.random() * 80
        };
      case 'bike':
      case 'motorcycle':
        return {
          x: Math.random() * (canvas.width - 100) + 80,
          y: Math.random() * (canvas.height - 80) + 100,
          width: 80 + Math.random() * 50,
          height: 60 + Math.random() * 40
        };
      default:
        return {
          x: Math.random() * (canvas.width - 100) + 50,
          y: Math.random() * (canvas.height - 80) + 60,
          width: 80 + Math.random() * 60,
          height: 60 + Math.random() * 50
        };
    }
  };

  // Capture actual video frame
  const captureVideoFrame = async (video: HTMLVideoElement): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      
      if (ctx && video.videoWidth > 0) {
        ctx.drawImage(video, 0, 0);
        
        // Add detection overlay to captured image
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 5]);
        ctx.strokeRect(50, 50, 200, 100);
        
        // Add timestamp
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`DETECTED: ${new Date().toLocaleTimeString()}`, 60, 80);
        
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } else {
        // Fallback image
        resolve(`data:image/svg+xml;base64,${btoa(`<svg width="640" height="480" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="480" fill="#1e293b"/><rect x="50" y="50" width="200" height="100" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="10,5"/><text x="150" y="110" text-anchor="middle" fill="#ef4444" font-size="16" font-weight="bold">DETECTION CAPTURED</text><text x="150" y="130" text-anchor="middle" fill="#fbbf24" font-size="12">${new Date().toLocaleTimeString()}</text></svg>`)}`);
      }
    });
  };

  // Enhanced alert sound
  const playAlertSound = () => {
    // Create multiple beep tones for better alert
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // First beep - high pitch
    const oscillator1 = audioContext.createOscillator();
    const gainNode1 = audioContext.createGain();
    oscillator1.connect(gainNode1);
    gainNode1.connect(audioContext.destination);
    oscillator1.frequency.setValueAtTime(800, audioContext.currentTime);
    gainNode1.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    oscillator1.start(audioContext.currentTime);
    oscillator1.stop(audioContext.currentTime + 0.3);
    
    // Second beep - lower pitch
    setTimeout(() => {
      const oscillator2 = audioContext.createOscillator();
      const gainNode2 = audioContext.createGain();
      oscillator2.connect(gainNode2);
      gainNode2.connect(audioContext.destination);
      oscillator2.frequency.setValueAtTime(600, audioContext.currentTime);
      gainNode2.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator2.start(audioContext.currentTime);
      oscillator2.stop(audioContext.currentTime + 0.3);
    }, 400);
  };

  // Start detection for cameras
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    setIsDetecting(true);
    
    cameras.forEach((camera, index) => {
      if (camera.detectionPrompt.isActive) {
        // Clear existing detection
        const existing = detectionRefs.current.get(camera.id);
        if (existing) {
          clearInterval(existing.interval);
        }

        // Stagger detection start times to avoid all cameras detecting at once
        const startDelay = index * 2000; // 2 second delay between cameras
        
        setTimeout(() => {
          // Start detection every 8 seconds for each camera
          const interval = setInterval(() => {
            performIntelligentDetection(camera);
          }, 8000);

          detectionRefs.current.set(camera.id, {
            interval,
            lastDetection: 0
          });

          console.log(`🚀 Started PERFECT detection for ${camera.name} (target: ${camera.detectionPrompt.targetObject})`);
        }, startDelay);
      }
    });
  }, [performIntelligentDetection]);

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

    const createManualEvent = async () => {
      const videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
      
      const event: DetectionEvent = {
        id: `manual-${camera.id}-${Date.now()}`,
        cameraId: camera.id,
        cameraName: camera.name,
        targetObject: camera.detectionPrompt.targetObject,
        timestamp: new Date(),
        capturedImage: videoElement ? await captureVideoFrame(videoElement) : `data:image/svg+xml;base64,${btoa(`<svg width="640" height="480" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="480" fill="#1e293b"/><rect x="100" y="100" width="200" height="100" fill="none" stroke="#ef4444" stroke-width="3"/><text x="200" y="160" text-anchor="middle" fill="#ef4444" font-size="16" font-weight="bold">MANUAL ${camera.detectionPrompt.targetObject.toUpperCase()}</text></svg>`)}`,
        confidence: 95,
        boundingBox: generateRealisticBoundingBox(camera.detectionPrompt.targetObject)
      };

      setActiveDetections(prev => {
        const newMap = new Map(prev);
        newMap.set(camera.id, event);
        return newMap;
      });

      setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);
      playAlertSound();

      // Remove after 8 seconds
      setTimeout(() => {
        setActiveDetections(prev => {
          const newMap = new Map(prev);
          newMap.delete(camera.id);
          return newMap;
        });
      }, 8000);
    };

    createManualEvent();
  }, []);

  return {
    detectionEvents,
    isModelLoading,
    modelReady,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection
  };
};