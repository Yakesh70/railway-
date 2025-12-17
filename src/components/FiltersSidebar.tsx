import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const FiltersSidebar = () => {
  const [sitesExpanded, setSitesExpanded] = useState(true);
  const [liveExpanded, setLiveExpanded] = useState(true);
  const [confidenceLevel, setConfidenceLevel] = useState([80]);

  return (
    <div className="flex flex-col h-full">
      {/* Sites Section */}
      <div className="border-b border-slate-700">
        <button
          onClick={() => setSitesExpanded(!sitesExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          🏢 Sites
          {sitesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {sitesExpanded && (
          <div className="px-6 pb-4">
            <div className="text-sm text-white bg-slate-800 px-3 py-2 rounded">
              📹 All Cameras (4)
            </div>
          </div>
        )}
      </div>

      {/* Filters Section */}
      <div className="border-b border-slate-700 flex-1 overflow-y-auto">
        <div className="px-6 py-4">
          <h3 className="text-sm font-medium text-slate-300 mb-4">🔍 Detection Filters</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Checkbox id="anomaly" defaultChecked className="border-blue-500 data-[state=checked]:bg-blue-600" />
              <Label htmlFor="anomaly" className="text-sm text-white cursor-pointer">
                🚨 Anomaly
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="person" className="border-slate-500" />
              <Label htmlFor="person" className="text-sm text-white cursor-pointer">
                👤 Person
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="vehicle" className="border-slate-500" />
              <Label htmlFor="vehicle" className="text-sm text-white cursor-pointer">
                🚗 Vehicle
              </Label>
            </div>
            <div className="mt-6">
              <Label className="text-sm text-slate-300 mb-2 block">
                🎯 Confidence Threshold
              </Label>
              <Slider
                value={confidenceLevel}
                onValueChange={setConfidenceLevel}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="text-right text-sm text-blue-400 mt-2 font-mono">{confidenceLevel[0]}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Section */}
      <div className="border-t border-slate-700">
        <button
          onClick={() => setLiveExpanded(!liveExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          🔴 Live Feed
          {liveExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {liveExpanded && (
          <div className="px-6 pb-4">
            <div className="bg-slate-800 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-300">Video Intelligence</span>
                <div className="w-10 h-6 bg-green-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="text-xs text-green-400">
                • Real-time processing active
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FiltersSidebar;
