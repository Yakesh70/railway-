import { useState, useEffect, useCallback, useRef } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';

export const useRealYOLOServer = () => {
  const [detectionEvents, setDetectionEvents] = useState<DetectionEvent[]>([]);
  const [activeDetections, setActiveDetections] = useState<Map<string, DetectionEvent>>(new Map());
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [serverConnected, setServerConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Connect to Python YOLO server
  useEffect(() => {
    const connectToServer = () => {
      try {
        console.log('🔗 Connecting to YOLO server...');
        const ws = new WebSocket('ws://localhost:8765');
        wsRef.current = ws;

        ws.onopen = () => {
          console.log('✅ Connected to YOLO server at ws://localhost:8765');
          setServerConnected(true);
          setIsModelLoading(false);
          setModelReady(true);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            if (data.type === 'status') {
              console.log('📡 Server status:', data.message);
              setModelReady(data.model_ready);
              setIsModelLoading(false);
            }
            
            else if (data.type === 'detection') {
              console.log(`🎯 Real YOLO Detection: ${data.target_object} in ${data.camera_name}`);
              
              const event: DetectionEvent = {
                id: `yolo-${data.camera_id}-${Date.now()}`,
                cameraId: data.camera_id,
                cameraName: data.camera_name,
                targetObject: data.target_object,
                timestamp: new Date(data.timestamp),
                capturedImage: data.captured_image,
                confidence: data.confidence,
                boundingBox: data.bbox
              };

              // Add to active detections
              setActiveDetections(prev => {
                const newMap = new Map(prev);
                newMap.set(data.camera_id, event);
                return newMap;
              });

              // Add to events history
              setDetectionEvents(prev => [event, ...prev.slice(0, 29)]);

              // Play alert sound
              const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxAL');
              audio.play().catch(() => {});

              // Remove from active after 8 seconds
              setTimeout(() => {
                setActiveDetections(prev => {
                  const newMap = new Map(prev);
                  newMap.delete(data.camera_id);
                  return newMap;
                });
              }, 8000);
            }
          } catch (error) {
            console.error('❌ Error parsing server message:', error);
          }
        };

        ws.onclose = (event) => {
          console.log('🔌 Disconnected from YOLO server:', event.code, event.reason);
          setServerConnected(false);
          setModelReady(false);
          setIsDetecting(false);
          
          // Reconnect after 3 seconds
          setTimeout(connectToServer, 3000);
        };

        ws.onerror = (error) => {
          console.error('❌ WebSocket connection failed. Make sure Python server is running on port 8765');
          console.error('Error details:', error);
          setServerConnected(false);
          setModelReady(false);
          setIsModelLoading(false);
        };

      } catch (error) {
        console.error('❌ Failed to connect to YOLO server:', error);
        setTimeout(connectToServer, 3000);
      }
    };

    connectToServer();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Send camera config to server
  const updateCameraConfig = useCallback((camera: CameraConfig) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'update_config',
        camera_id: camera.id,
        active: camera.detectionPrompt.isActive,
        target: camera.detectionPrompt.targetObject
      };
      wsRef.current.send(JSON.stringify(message));
      console.log(`📝 Updated server config for Camera ${camera.id}`);
    }
  }, []);

  // Start detection (server handles this automatically)
  const startDetection = useCallback((cameras: CameraConfig[]) => {
    if (!serverConnected) {
      console.log('⏳ YOLO server not connected yet...');
      return;
    }

    setIsDetecting(true);
    
    // Send all camera configs to server
    cameras.forEach(camera => {
      updateCameraConfig(camera);
    });
    
    console.log('🚀 Started real YOLO detection on server');
  }, [serverConnected, updateCameraConfig]);

  // Stop detection
  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    setActiveDetections(new Map());
    console.log('🛑 Stopped YOLO detection');
  }, []);

  // Get active detection for camera
  const getActiveDetection = useCallback((cameraId: string) => {
    return activeDetections.get(cameraId);
  }, [activeDetections]);

  // Manual detection trigger
  const triggerManualDetection = useCallback((camera: CameraConfig) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'manual_detection',
        camera_id: camera.id
      };
      wsRef.current.send(JSON.stringify(message));
      console.log(`🔍 Triggered manual detection for Camera ${camera.id}`);
    }
  }, []);

  return {
    detectionEvents,
    isModelLoading,
    modelReady: modelReady && serverConnected,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection,
    serverConnected,
    updateCameraConfig
  };
};