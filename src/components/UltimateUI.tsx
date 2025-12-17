import { useState, useEffect } from 'react';
import { Shield, Activity, Zap, Eye, Settings, Maximize2, X, Camera, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CameraConfig, DetectionEvent } from '@/types/detection';
import VideoFeed from './VideoFeed';
import CameraPromptEditor from './CameraPromptEditor';
import { cn } from '@/lib/utils';

interface UltimateUIProps {
  cameras: CameraConfig[];
  detectionEvents: DetectionEvent[];
  getActiveDetection: (cameraId: string) => DetectionEvent | undefined;
  onUpdateCamera: (cameraId: string, updates: Partial<CameraConfig>) => void;
  onManualDetection: (camera: CameraConfig) => void;
  isDetecting: boolean;
  modelReady: boolean;
}

const UltimateUI = ({
  cameras,
  detectionEvents,
  getActiveDetection,
  onUpdateCamera,
  onManualDetection,
  isDetecting,
  modelReady
}: UltimateUIProps) => {
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [editingCamera, setEditingCamera] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedCameraData = cameras.find(c => c.id === selectedCamera);
  const activeCameras = cameras.filter(c => c.detectionPrompt.isActive).length;
  const totalDetections = detectionEvents.length;

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col overflow-hidden">
      {/* Ultimate Header */}
      <header className="h-20 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 shadow-2xl">
        <div className="h-full flex items-center justify-between px-8">
          {/* Logo Section */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                AI EYE GUARD
              </h1>
              <p className="text-sm text-slate-400 font-medium">Advanced Surveillance System</p>
            </div>
          </div>

          {/* Status Center */}
          <div className="flex items-center gap-6">
            <div className="bg-slate-800 rounded-xl px-4 py-2 border border-slate-700">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-3 h-3 rounded-full",
                  isDetecting ? "bg-green-500 animate-pulse shadow-lg shadow-green-500/50" : "bg-slate-500"
                )} />
                <span className="text-white font-semibold text-sm">
                  {isDetecting ? 'AI ACTIVE' : 'STANDBY'}
                </span>
              </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl px-4 py-2 border border-slate-700">
              <div className="flex items-center gap-3">
                <Camera className="w-4 h-4 text-blue-400" />
                <span className="text-white font-semibold text-sm">
                  {activeCameras}/4 ACTIVE
                </span>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl px-4 py-2 border border-slate-700">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <span className="text-white font-semibold text-sm">
                  {totalDetections} ALERTS
                </span>
              </div>
            </div>
          </div>

          {/* Time Section */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-white font-bold text-lg font-mono">
                {currentTime.toLocaleTimeString()}
              </div>
              <div className="text-slate-400 text-sm">
                {currentTime.toLocaleDateString()}
              </div>
            </div>
            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
              <Eye className="w-5 h-5 text-slate-300" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Camera Grid */}
        <div className={cn(
          "transition-all duration-700 ease-in-out p-6",
          selectedCamera ? "w-2/3" : "flex-1"
        )}>
          <div className="grid grid-cols-2 gap-6 h-full">
            {cameras.map((camera, index) => (
              <div key={camera.id} className="relative group">
                {/* Camera Number Badge */}
                <div className="absolute -top-3 -left-3 z-20 w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>

                {/* Detection Status Badge */}
                {camera.detectionPrompt.isActive && (
                  <div className="absolute -top-3 -right-3 z-20">
                    <div className="w-6 h-6 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
                  </div>
                )}

                <VideoFeed
                  camera={camera}
                  time={currentTime.toLocaleTimeString()}
                  fps={camera.isLive ? 30 : 20}
                  bitrate={camera.isLive ? '3.2 Mbps' : '2.4 Mbps'}
                  detectionEvent={getActiveDetection(camera.id)}
                  onEdit={() => setEditingCamera(camera.id)}
                  onManualDetection={() => onManualDetection(camera)}
                  onClick={() => setSelectedCamera(camera.id)}
                  isSelected={selectedCamera === camera.id}
                />

                {/* Quick Actions */}
                <div className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCamera(camera.id);
                    }}
                    className="flex-1 bg-blue-600/90 hover:bg-blue-700 text-white backdrop-blur-sm"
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
                    className="flex-1 bg-yellow-600/90 hover:bg-yellow-700 text-white backdrop-blur-sm"
                  >
                    <Zap className="w-3 h-3 mr-1" />
                    Test
                  </Button>
                </div>

                {/* Camera Prompt Editor */}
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

        {/* Ultimate Right Sidebar */}
        {selectedCamera && selectedCameraData && (
          <div className="w-1/3 bg-gradient-to-b from-slate-900 to-slate-950 border-l border-slate-700 shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedCameraData.name}</h3>
                    <p className="text-slate-400 text-sm">Camera Details & Control</p>
                  </div>
                </div>
                <Button
                  onClick={() => setSelectedCamera(null)}
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                  <div className="text-slate-400 text-xs">Status</div>
                  <div className={cn(
                    "font-bold text-sm",
                    selectedCameraData.detectionPrompt.isActive ? "text-green-400" : "text-slate-400"
                  )}>
                    {selectedCameraData.detectionPrompt.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                  <div className="text-slate-400 text-xs">Target</div>
                  <div className="text-white font-bold text-sm uppercase">
                    {selectedCameraData.detectionPrompt.targetObject}
                  </div>
                </div>
              </div>
            </div>

            {/* Large Video */}
            <div className="p-6">
              <div className="aspect-video rounded-xl overflow-hidden border-2 border-slate-700 shadow-xl">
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
                  onClick={() => setEditingCamera(selectedCamera)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configure
                </Button>
                <Button
                  onClick={() => onManualDetection(selectedCameraData)}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Test Detect
                </Button>
              </div>

              {/* Technical Specs */}
              <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Technical Specifications
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-slate-400">Resolution</div>
                    <div className="text-white font-medium">1920×1080</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Frame Rate</div>
                    <div className="text-white font-medium">{selectedCameraData.isLive ? '30' : '20'} FPS</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Bitrate</div>
                    <div className="text-white font-medium">{selectedCameraData.isLive ? '3.2' : '2.4'} Mbps</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Codec</div>
                    <div className="text-white font-medium">H.264</div>
                  </div>
                </div>
              </div>

              {/* Active Detection */}
              {getActiveDetection(selectedCamera) && (
                <div className="mt-4 bg-gradient-to-r from-red-900/50 to-orange-900/50 rounded-xl p-4 border border-red-700">
                  <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    ACTIVE DETECTION
                  </h4>
                  <div className="text-white font-bold">
                    {getActiveDetection(selectedCamera)?.targetObject.toUpperCase()} DETECTED
                  </div>
                  <div className="text-red-300 text-sm mt-1">
                    Confidence: {getActiveDetection(selectedCamera)?.confidence}%
                  </div>
                  <div className="text-slate-400 text-xs mt-1">
                    {getActiveDetection(selectedCamera)?.timestamp.toLocaleTimeString()}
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

export default UltimateUI;