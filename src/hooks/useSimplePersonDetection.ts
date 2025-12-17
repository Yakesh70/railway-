import { useState, useCallback } from 'react';

interface PersonDetection {
  id: string;
  cameraId: string;
  cameraName: string;
  timestamp: Date;
  location: string;
  confidence: number;
  capturedImage: string;
  enhanced: boolean;
}

export const useSimplePersonDetection = () => {
  const [detections, setDetections] = useState<PersonDetection[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, PersonDetection>>(new Map());
  const [isDetecting, setIsDetecting] = useState(false);

  // Capture image from video
  const captureImage = useCallback((videoElement: HTMLVideoElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    // Apply enhancement
    ctx.filter = 'brightness(1.3) contrast(1.4) saturate(1.2)';
    ctx.drawImage(canvas, 0, 0);
    
    return canvas.toDataURL('image/jpeg', 0.9);
  }, []);

  // Play beep sound
  const playBeep = useCallback(() => {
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
  }, []);

  // Simulate person detection (for demo)
  const triggerDetection = useCallback((cameraId: string, cameraName: string, location: string) => {
    // Try multiple selectors to find the video
    let videoElement = document.querySelector(`[data-camera-id="${cameraId}"] video`) as HTMLVideoElement;
    
    if (!videoElement) {
      // Try finding any video element
      videoElement = document.querySelector('video') as HTMLVideoElement;
    }
    
    if (!videoElement) {
      alert('❌ Video not found! Make sure video is uploaded and playing.');
      console.log('🔍 Available elements:', {
        videosWithDataId: document.querySelectorAll('[data-camera-id] video').length,
        allVideos: document.querySelectorAll('video').length,
        cameraId: cameraId
      });
      return;
    }

    console.log('✅ Video found:', {
      src: videoElement.src,
      readyState: videoElement.readyState,
      videoWidth: videoElement.videoWidth,
      videoHeight: videoElement.videoHeight
    });

    if (videoElement.readyState < 2) {
      alert('❌ Video not ready! Wait for video to load or try again.');
      return;
    }

    // Capture image
    const capturedImage = captureImage(videoElement);
    
    const detection: PersonDetection = {
      id: `person_${cameraId}_${Date.now()}`,
      cameraId,
      cameraName,
      timestamp: new Date(),
      location,
      confidence: Math.floor(Math.random() * 20) + 80, // 80-99%
      capturedImage,
      enhanced: true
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
    alert(`🚨 PERSON DETECTED!\nCamera: ${cameraName}\nLocation: ${location}\nConfidence: ${detection.confidence}%\nTime: ${detection.timestamp.toLocaleTimeString()}`);

    console.log('🚨 PERSON DETECTED:', detection);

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

  }, [captureImage, playBeep]);

  // Start detection (auto-trigger every 3 seconds for demo)
  const startDetection = useCallback((cameras: any[]) => {
    setIsDetecting(true);
    
    // Auto-detect every 5 seconds for demo
    const interval = setInterval(() => {
      const camera = cameras[0]; // First camera
      if (camera) {
        // Try to find any video element
        let videoElement = document.querySelector(`[data-camera-id="${camera.id}"] video`) as HTMLVideoElement;
        if (!videoElement) {
          videoElement = document.querySelector('video') as HTMLVideoElement;
        }
        
        if (videoElement && videoElement.readyState >= 2) {
          triggerDetection(camera.id, camera.name, camera.location);
        }
      }
    }, 5000);

    // Store interval for cleanup
    (window as any).detectionInterval = interval;
    
    console.log('🚀 Auto-detection started (every 5 seconds)');
  }, [triggerDetection]);

  // Stop detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    if ((window as any).detectionInterval) {
      clearInterval((window as any).detectionInterval);
    }
    console.log('🛑 Detection stopped');
  }, []);

  // Get active detection
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  return {
    detections,
    activeDetections,
    isModelLoading: false,
    modelReady: true,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection: triggerDetection,
    getStoredDetections: () => JSON.parse(localStorage.getItem('railway_detections') || '[]')
  };
};