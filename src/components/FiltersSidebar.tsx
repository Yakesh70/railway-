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
    <div className="w-64 bg-sidebar border-r border-border h-screen flex flex-col">
      {/* Sites Section */}
      <div className="border-b border-border">
        <button
          onClick={() => setSitesExpanded(!sitesExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Sites
          {sitesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {sitesExpanded && (
          <div className="px-6 pb-4">
            <div className="text-sm text-foreground">All Cameras</div>
          </div>
        )}
      </div>

      {/* Filters Section */}
      <div className="border-b border-border flex-1 overflow-y-auto">
        <div className="px-6 py-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Filters</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Checkbox id="anomaly" defaultChecked className="border-primary data-[state=checked]:bg-primary" />
              <Label htmlFor="anomaly" className="text-sm text-foreground cursor-pointer">
                Anomaly
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="person" className="border-muted-foreground" />
              <Label htmlFor="person" className="text-sm text-foreground cursor-pointer">
                Person
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="vehicle" className="border-muted-foreground" />
              <Label htmlFor="vehicle" className="text-sm text-foreground cursor-pointer">
                Vehicle
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox id="confidence" className="border-muted-foreground" />
              <Label htmlFor="confidence" className="text-sm text-foreground cursor-pointer">
                Confidence
              </Label>
            </div>
            <div className="pt-2">
              <Slider
                value={confidenceLevel}
                onValueChange={setConfidenceLevel}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="text-right text-sm text-foreground mt-2">{confidenceLevel[0]}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Section */}
      <div className="border-t border-border">
        <button
          onClick={() => setLiveExpanded(!liveExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Live
          {liveExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {liveExpanded && (
          <div className="px-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">VI</div>
            </div>
            <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FiltersSidebar;
