import { useState, useEffect } from 'react';
import { Shield, Settings, Play, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CameraConfig, DetectionEvent } from '@/types/detection';
import VideoFeed from './VideoFeed';
import CameraPromptEditor from './CameraPromptEditor';

interface CleanCorporateUIProps {
  cameras: CameraConfig[];
  detectionEvents: DetectionEvent[];
  getActiveDetection: (cameraId: string) => DetectionEvent | undefined;
  onUpdateCamera: (cameraId: string, updates: Partial<CameraConfig>) => void;
  onManualDetection: (camera: CameraConfig) => void;
  isDetecting: boolean;
  isModelLoading?: boolean;
  modelReady?: boolean;
}

const CleanCorporateUI = ({
  cameras,
  detectionEvents,
  getActiveDetection,
  onUpdateCamera,
  onManualDetection,
  isDetecting,
  isModelLoading = false,
  modelReady = true
}: CleanCorporateUIProps) => {
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [editingCamera, setEditingCamera] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedCameraData = cameras.find(c => c.id === selectedCamera);

  return (
    <div className="h-screen w-screen bg-gray-50 flex flex-col">
      {/* Server Connection Banner */}
      {isModelLoading && (
        <div className="bg-blue-50 border-b border-blue-200 p-3">
          <div className="flex items-center justify-center gap-3">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-blue-800 font-medium">Connecting to YOLO Server...</span>
          </div>
        </div>
      )}
      
      {modelReady && !isModelLoading && (
        <div className="bg-green-50 border-b border-green-200 p-2">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
            <span className="text-green-800 text-sm font-medium">
              🔥 Real YOLOv8 Server Connected - {isDetecting ? 'Auto Detection Active' : 'Ready for Detection'}
            </span>
          </div>
        </div>
      )}

      {/* Clean Header */}
      <header className="h-16 bg-white border-b border-gray-200 shadow-sm">
        <div className="h-full flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">AI Eye Guard</h1>
              <p className="text-sm text-gray-500">Surveillance System</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isDetecting && modelReady ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm text-gray-600">
                {isModelLoading ? 'Connecting...' : isDetecting && modelReady ? '🔥 YOLOv8 Active' : modelReady ? '✅ YOLOv8 Ready' : '❌ Disconnected'}
              </span>
            </div>
            
            <div className="text-sm text-gray-600">
              {cameras.filter(c => c.detectionPrompt.isActive).length}/4 Cameras Active
            </div>

            <div className="text-sm font-mono text-gray-900">
              {currentTime.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Camera Grid */}
        <div className={`${selectedCamera ? 'w-2/3' : 'flex-1'} p-6 transition-all duration-300`}>
          <div className="grid grid-cols-2 gap-4 h-full">
            {cameras.map((camera, index) => (
              <div key={camera.id} className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* Camera Label */}
                <div className="absolute top-3 left-3 z-10 bg-white/90 px-2 py-1 rounded text-xs font-medium text-gray-700">
                  Camera {index + 1}
                </div>

                {/* Status Indicator */}
                <div className="absolute top-3 right-3 z-10">
                  <div className={`w-3 h-3 rounded-full ${
                    camera.detectionPrompt.isActive ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                </div>

                <VideoFeed
                  camera={camera}
                  time={currentTime.toLocaleTimeString()}
                  fps={camera.isLive ? 30 : 20}
                  bitrate={camera.isLive ? '3.2 Mbps' : '2.4 Mbps'}
                  detectionEvent={getActiveDetection(camera.id)}
                  onClick={() => setSelectedCamera(camera.id)}
                  isSelected={selectedCamera === camera.id}
                />

                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-gray-200 p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-900">
                      {camera.name}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCamera(camera.id);
                        }}
                        className="h-7 px-2 text-xs"
                      >
                        <Settings className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onManualDetection(camera);
                        }}
                        className="h-7 px-2 text-xs bg-blue-600 hover:bg-blue-700"
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Test
                      </Button>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 mt-1">
                    Target: {camera.detectionPrompt.isActive ? camera.detectionPrompt.targetObject : 'None'}
                  </div>
                </div>

                {/* Editor Modal */}
                {editingCamera === camera.id && (
                  <CameraPromptEditor
                    camera={camera}
                    onUpdate={(updates) => onUpdateCamera(camera.id, updates)}
                    onClose={() => setEditingCamera(null)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        {selectedCamera && selectedCameraData && (
          <div className="w-1/3 bg-white border-l border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
                    <Eye className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{selectedCameraData.name}</h3>
                    <p className="text-sm text-gray-500">Camera Details</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCamera(null)}
                  className="text-gray-400"
                >
                  ×
                </Button>
              </div>
            </div>

            {/* Large Video */}
            <div className="p-6">
              <div className="aspect-video bg-black rounded border border-gray-200 overflow-hidden">
                <VideoFeed
                  camera={selectedCameraData}
                  time={currentTime.toLocaleTimeString()}
                  fps={selectedCameraData.isLive ? 30 : 20}
                  bitrate={selectedCameraData.isLive ? '3.2 Mbps' : '2.4 Mbps'}
                  detectionEvent={getActiveDetection(selectedCamera)}
                  isDetailView={true}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="px-6 pb-6">
              <div className="grid grid-cols-2 gap-3 mb-6">
                <Button
                  variant="outline"
                  onClick={() => setEditingCamera(selectedCamera)}
                  className="w-full"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configure
                </Button>
                <Button
                  onClick={() => onManualDetection(selectedCameraData)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Test Detection
                </Button>
              </div>

              {/* Camera Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Camera Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status:</span>
                    <span className={selectedCameraData.detectionPrompt.isActive ? 'text-green-600' : 'text-gray-400'}>
                      {selectedCameraData.detectionPrompt.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Target:</span>
                    <span className="text-gray-900 capitalize">
                      {selectedCameraData.detectionPrompt.targetObject}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Resolution:</span>
                    <span className="text-gray-900">1920×1080</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Frame Rate:</span>
                    <span className="text-gray-900">{selectedCameraData.isLive ? 30 : 20} FPS</span>
                  </div>
                </div>
              </div>

              {/* Active Detection */}
              {getActiveDetection(selectedCamera) && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2">Active Detection</h4>
                  <div className="text-sm text-red-700">
                    <div className="font-medium">
                      {getActiveDetection(selectedCamera)?.targetObject.toUpperCase()} DETECTED
                    </div>
                    <div className="text-red-600 mt-1">
                      Confidence: {getActiveDetection(selectedCamera)?.confidence}%
                    </div>
                    <div className="text-red-500 text-xs mt-1">
                      {getActiveDetection(selectedCamera)?.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CleanCorporateUI;