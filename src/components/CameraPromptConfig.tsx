
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { CameraConfig } from '@/types/detection';

interface CameraPromptConfigProps {
  cameras: CameraConfig[];
  onUpdateCamera: (cameraId: string, updates: Partial<CameraConfig>) => void;
}

const CameraPromptConfig = ({ cameras, onUpdateCamera }: CameraPromptConfigProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        ⚙️ AI Detection Configuration
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cameras.map((camera) => (
          <div key={camera.id} className="bg-slate-800 border border-slate-600 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-white text-sm">{camera.name}</h4>
              <div className={`w-3 h-3 rounded-full ${
                camera.detectionPrompt.isActive ? 'bg-green-500 animate-pulse' : 'bg-slate-500'
              }`} />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-slate-300">Active</Label>
                <Switch
                  checked={camera.detectionPrompt.isActive}
                  onCheckedChange={(checked) => 
                    onUpdateCamera(camera.id, {
                      detectionPrompt: { ...camera.detectionPrompt, isActive: checked }
                    })
                  }
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-slate-300">Target Object</Label>
                <Select
                  value={camera.detectionPrompt.targetObject}
                  onValueChange={(value: 'car' | 'human' | 'person' | 'vehicle') =>
                    onUpdateCamera(camera.id, {
                      detectionPrompt: { ...camera.detectionPrompt, targetObject: value }
                    })
                  }
                >
                  <SelectTrigger className="w-full bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    <SelectItem value="car" className="text-white hover:bg-slate-600">🚗 Car</SelectItem>
                    <SelectItem value="vehicle" className="text-white hover:bg-slate-600">🚚 Vehicle</SelectItem>
                    <SelectItem value="human" className="text-white hover:bg-slate-600">👤 Human</SelectItem>
                    <SelectItem value="person" className="text-white hover:bg-slate-600">👥 Person</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CameraPromptConfig;