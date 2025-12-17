import { ScrollArea } from '@/components/ui/scroll-area';
import { DetectionEvent } from '@/types/detection';

interface IncidentsSidebarProps {
  detectionEvents: DetectionEvent[];
  selectedCamera?: string;
}

const IncidentsSidebar = ({ detectionEvents, selectedCamera }: IncidentsSidebarProps) => {
  return (
    <div className="w-96 bg-slate-900 border-l border-slate-700 h-screen flex flex-col">
      {/* Incidents List */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-700 bg-slate-800">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            🚨 Detection Events
            <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
              {detectionEvents.length}
            </span>
          </h3>
        </div>
        <ScrollArea className="flex-1">
          <div className="px-6 py-2 space-y-3">
            {detectionEvents.length === 0 ? (
              <div className="text-center text-slate-400 text-sm py-12">
                <div className="text-4xl mb-4">🔍</div>
                <div>No detections yet</div>
                <div className="text-xs mt-2">AI monitoring active...</div>
              </div>
            ) : (
              detectionEvents.map((event) => (
                <div
                  key={event.id}
                  className="py-4 border-b border-slate-700 last:border-0 cursor-pointer hover:bg-slate-800/50 -mx-2 px-4 rounded-lg transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <img 
                        src={event.capturedImage} 
                        alt="Captured detection" 
                        className="w-16 h-12 object-cover rounded-lg border border-slate-600"
                      />
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">•</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-white mb-1 flex items-center gap-2">
                        📸 {event.targetObject.toUpperCase()}
                        <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">
                          {event.confidence}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 mb-1">
                        {event.cameraName}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        {event.timestamp.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Detection Stats */}
      <div className="border-t border-slate-700 bg-slate-800 px-6 py-4">
        <h3 className="text-base font-semibold text-white mb-4">📊 Statistics</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Total</div>
            <div className="text-white font-bold text-lg">{detectionEvents.length}</div>
          </div>
          <div className="bg-slate-700 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Active</div>
            <div className="text-green-400 font-bold text-lg">4</div>
          </div>
        </div>
        <div className="mt-4 text-xs">
          <div className="text-slate-400">Last Detection:</div>
          <div className="text-white font-mono">
            {detectionEvents.length > 0 
              ? detectionEvents[0].timestamp.toLocaleTimeString()
              : 'None'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentsSidebar;
