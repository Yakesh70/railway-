import { Camera } from '@/types/camera';
import CameraFeed from './CameraFeed';
import { cn } from '@/lib/utils';

interface CameraGridProps {
  cameras: Camera[];
  gridSize: number;
  onCameraClick: (camera: Camera) => void;
}

const CameraGrid = ({ cameras, gridSize, onCameraClick }: CameraGridProps) => {
  return (
    <div
      className={cn(
        "grid gap-4 w-full h-full",
        gridSize === 2 && "grid-cols-2",
        gridSize === 3 && "grid-cols-3",
        gridSize === 4 && "grid-cols-4"
      )}
    >
      {cameras.slice(0, gridSize * gridSize).map((camera) => (
        <CameraFeed
          key={camera.id}
          camera={camera}
          onClick={() => onCameraClick(camera)}
        />
      ))}
    </div>
  );
};

export default CameraGrid;
