import { useState, useEffect } from 'react';
import { Camera, Alert } from '@/types/camera';
import CameraGrid from '@/components/CameraGrid';
import AlertLog from '@/components/AlertLog';
import CameraDetail from '@/components/CameraDetail';
import DashboardHeader from '@/components/DashboardHeader';

// Mock data generator
const generateMockCameras = (): Camera[] => {
  const locations = [
    'Main Entrance',
    'Parking Lot A',
    'Lobby',
    'Server Room',
    'Hallway 2nd Floor',
    'Emergency Exit',
    'Reception Area',
    'Storage Room',
    'Loading Dock',
    'Perimeter North',
    'Perimeter South',
    'Perimeter East',
    'Perimeter West',
    'Cafeteria',
    'Executive Office',
    'Data Center',
  ];

  return locations.map((location, index) => {
    const hasAnomaly = Math.random() > 0.7;
    const anomalies = hasAnomaly
      ? [
          {
            id: `anomaly-${index}`,
            type: ['Unauthorized Access', 'Suspicious Movement', 'Object Left Behind', 'Loitering'][
              Math.floor(Math.random() * 4)
            ],
            description: [
              'Unidentified person detected in restricted area',
              'Unusual movement pattern detected',
              'Unattended object detected',
              'Person loitering for extended period',
            ][Math.floor(Math.random() * 4)],
            coordinates: {
              x: Math.random() * 60 + 10,
              y: Math.random() * 60 + 10,
              width: Math.random() * 20 + 15,
              height: Math.random() * 20 + 15,
            },
            severity: (['low', 'medium', 'high', 'critical'] as const)[
              Math.floor(Math.random() * 4)
            ],
            timestamp: new Date(Date.now() - Math.random() * 3600000),
          },
        ]
      : [];

    return {
      id: `camera-${index + 1}`,
      name: `CAM-${String(index + 1).padStart(3, '0')}`,
      location,
      status: hasAnomaly ? 'alert' : 'normal',
      lastUpdate: new Date(),
      anomalies,
    };
  });
};

const Index = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [gridSize, setGridSize] = useState(3);

  useEffect(() => {
    const mockCameras = generateMockCameras();
    setCameras(mockCameras);

    const mockAlerts: Alert[] = mockCameras
      .filter((camera) => camera.status === 'alert')
      .flatMap((camera) =>
        camera.anomalies.map((anomaly) => ({
          id: `alert-${camera.id}-${anomaly.id}`,
          cameraId: camera.id,
          cameraName: camera.name,
          location: camera.location,
          anomaly,
          timestamp: anomaly.timestamp,
          acknowledged: false,
        }))
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    setAlerts(mockAlerts);

    // Simulate real-time updates
    const interval = setInterval(() => {
      setCameras((prevCameras) => {
        const updatedCameras = prevCameras.map((camera) => {
          if (Math.random() > 0.95) {
            const newStatus: 'alert' | 'normal' = camera.status === 'alert' ? 'normal' : 'alert';
            return {
              ...camera,
              status: newStatus,
              lastUpdate: new Date(),
              anomalies: newStatus === 'alert' ? [
                {
                  id: `anomaly-${Date.now()}`,
                  type: ['Unauthorized Access', 'Suspicious Movement'][Math.floor(Math.random() * 2)],
                  description: 'New anomaly detected',
                  coordinates: {
                    x: Math.random() * 60 + 10,
                    y: Math.random() * 60 + 10,
                    width: Math.random() * 20 + 15,
                    height: Math.random() * 20 + 15,
                  },
                  severity: (['medium', 'high', 'critical'] as const)[Math.floor(Math.random() * 3)],
                  timestamp: new Date(),
                },
              ] : [],
            };
          }
          return camera;
        });
        return updatedCameras;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const activeAlerts = cameras.filter((c) => c.status === 'alert').length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader
        gridSize={gridSize}
        onGridSizeChange={setGridSize}
        alerts={alerts}
        activeAlerts={activeAlerts}
        totalCameras={cameras.length}
      />

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Main Camera Grid */}
        <div className="flex-1 overflow-auto">
          <CameraGrid
            cameras={cameras}
            gridSize={gridSize}
            onCameraClick={setSelectedCamera}
          />
        </div>

        {/* Alert Log Sidebar */}
        <div className="w-96 overflow-hidden">
          <AlertLog alerts={alerts} />
        </div>
      </div>

      {/* Camera Detail Modal */}
      <CameraDetail
        camera={selectedCamera}
        open={!!selectedCamera}
        onClose={() => setSelectedCamera(null)}
      />
    </div>
  );
};

export default Index;
