import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CameraConfig, DetectionEvent } from '@/types/detection';
import { Zap } from 'lucide-react';

interface ManualDetectionButtonProps {
  camera: CameraConfig;
  onDetection: () => void;
}

const ManualDetectionButton = ({ camera, onDetection }: ManualDetectionButtonProps) => {
  const [isTriggering, setIsTriggering] = useState(false);

  const triggerDetection = () => {
    if (!camera.detectionPrompt.isActive || isTriggering) return;

    setIsTriggering(true);
    onDetection();
    
    setTimeout(() => setIsTriggering(false), 2000);
  };

  if (!camera.detectionPrompt.isActive) return null;

  return (
    <Button
      onClick={triggerDetection}
      disabled={isTriggering}
      className="absolute bottom-16 right-3 z-20 bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-3 py-1"
      size="sm"
    >
      <Zap className="w-3 h-3 mr-1" />
      {isTriggering ? 'DETECTING...' : 'TEST DETECT'}
    </Button>
  );
};

export default ManualDetectionButton;