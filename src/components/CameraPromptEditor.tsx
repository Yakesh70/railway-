import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { CameraConfig } from '@/types/detection';
import { X, Settings } from 'lucide-react';

interface CameraPromptEditorProps {
  camera: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onClose: () => void;
}

const CameraPromptEditor = ({ camera, onUpdate, onClose }: CameraPromptEditorProps) => {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-slate-800 border border-slate-600 rounded-lg p-6 w-96 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold text-white">Edit Detection</h3>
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

        <div className="space-y-6">
          <div>
            <Label className="text-white font-medium mb-2 block">{camera.name}</Label>
            <div className="text-sm text-slate-400">Configure AI detection settings</div>
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-white">Enable Detection</Label>
            <Switch
              checked={camera.detectionPrompt.isActive}
              onCheckedChange={(checked) => 
                onUpdate({
                  detectionPrompt: { ...camera.detectionPrompt, isActive: checked }
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-white">Target Object</Label>
            <Select
              value={camera.detectionPrompt.targetObject}
              onValueChange={(value: any) =>
                onUpdate({
                  detectionPrompt: { ...camera.detectionPrompt, targetObject: value }
                })
              }
            >
              <SelectTrigger className="w-full bg-slate-700 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                <SelectItem value="car" className="text-white hover:bg-slate-600">🚗 Car</SelectItem>
                <SelectItem value="vehicle" className="text-white hover:bg-slate-600">🚙 Vehicle</SelectItem>
                <SelectItem value="truck" className="text-white hover:bg-slate-600">🚚 Truck</SelectItem>
                <SelectItem value="bus" className="text-white hover:bg-slate-600">🚌 Bus</SelectItem>
                <SelectItem value="bike" className="text-white hover:bg-slate-600">🚲 Bike</SelectItem>
                <SelectItem value="motorcycle" className="text-white hover:bg-slate-600">🏍️ Motorcycle</SelectItem>
                <SelectItem value="human" className="text-white hover:bg-slate-600">👤 Human</SelectItem>
                <SelectItem value="person" className="text-white hover:bg-slate-600">👥 Person</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4 border-t border-slate-600">
            <Button 
              onClick={onClose}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraPromptEditor;