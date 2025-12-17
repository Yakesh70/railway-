import { X, Maximize2, Settings, Activity, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CameraConfig, DetectionEvent } from '@/types/detection';
import VideoFeed from './VideoFeed';
import { cn } from '@/lib/utils';

interface CameraDetailViewProps {
  camera: CameraConfig;
  detectionEvent?: DetectionEvent;
  onClose: () => void;
  onEdit: () => void;
  onManualDetection: () => void;
  currentTime: string;
}

const CameraDetailView = ({ 
  camera, 
  detectionEvent, 
  onClose, 
  onEdit, 
  onManualDetection,
  currentTime 
}: CameraDetailViewProps) => {
  return (
    <div className="w-96 bg-slate-900 border-l border-slate-700 flex flex-col h-full">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">{camera.name}</h3>
              <div className="flex items-center gap-2 text-sm">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  camera.detectionPrompt.isActive ? "bg-green-500 animate-pulse" : "bg-slate-500"
                )} />
                <span className={cn(
                  "text-xs",
                  camera.detectionPrompt.isActive ? "text-green-400" : "text-slate-400"
                )}>
                  {camera.detectionPrompt.isActive 
                    ? `Detecting ${camera.detectionPrompt.targetObject}` 
                    : 'Detection Off'
                  }
                </span>
              </div>
            </div>
          </div>
          <Button 
            onClick={onClose}
            variant="ghost" 
            size="sm"
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={onEdit}
            size="sm"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Settings className="w-4 h-4 mr-2" />
            Edit Detection
          </Button>
          <Button 
            onClick={onManualDetection}
            size="sm"
            variant="outline"
            className="border-yellow-600 text-yellow-400 hover:bg-yellow-600 hover:text-white"
          >
            <Activity className="w-4 h-4 mr-2" />
            Test
          </Button>
        </div>
      </div>

      {/* Large Video Feed */}
      <div className="flex-1 p-4">
        <div className="h-full">
          <VideoFeed
            camera={camera}
            time={currentTime}
            fps={camera.isLive ? 30 : 20}
            bitrate={camera.isLive ? '3.2 Mbps' : '2.4 Mbps'}
            detectionEvent={detectionEvent}
            isDetailView={true}
          />
        </div>
      </div>

      {/* Camera Stats */}
      <div className="bg-slate-800 border-t border-slate-700 p-4">
        <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
          <Maximize2 className="w-4 h-4" />
          Camera Statistics
        </h4>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Resolution</div>
            <div className="text-white font-bold">1920x1080</div>
          </div>
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">FPS</div>
            <div className="text-white font-bold">{camera.isLive ? 30 : 20}</div>
          </div>
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Bitrate</div>
            <div className="text-white font-bold">{camera.isLive ? '3.2M' : '2.4M'}</div>
          </div>
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Status</div>
            <div className="text-green-400 font-bold">LIVE</div>
          </div>
        </div>

        {detectionEvent && (
          <div className="mt-4 bg-red-900/50 border border-red-700 rounded-lg p-3">
            <div className="text-red-400 text-xs font-medium mb-1">ACTIVE DETECTION</div>
            <div className="text-white font-bold text-sm">
              {detectionEvent.targetObject.toUpperCase()} - {detectionEvent.confidence}%
            </div>
            <div className="text-slate-400 text-xs mt-1">
              {detectionEvent.timestamp.toLocaleTimeString()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraDetailView;