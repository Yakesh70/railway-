import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Shield, 
  Camera, 
  AlertTriangle, 
  Users, 
  Car, 
  Activity,
  Settings,
  Play,
  Pause,
  Volume2,
  Maximize,
  Grid3X3,
  Eye,
  Clock,
  MapPin,
  Zap
} from 'lucide-react';

interface Detection {
  id: string;
  camera: string;
  object: string;
  confidence: number;
  timestamp: Date;
  location: string;
}

const ProfessionalSurveillanceUI = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [detections, setDetections] = useState<Detection[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulate detections
  useEffect(() => {
    const interval = setInterval(() => {
      const objects = ['Person', 'Vehicle', 'Package', 'Animal'];
      const cameras = ['CAM-01', 'CAM-02', 'CAM-03', 'CAM-04'];
      const locations = ['Main Entrance', 'Parking Lot', 'Loading Bay', 'Perimeter'];
      
      const newDetection: Detection = {
        id: Date.now().toString(),
        camera: cameras[Math.floor(Math.random() * cameras.length)],
        object: objects[Math.floor(Math.random() * objects.length)],
        confidence: Math.floor(Math.random() * 30) + 70,
        timestamp: new Date(),
        location: locations[Math.floor(Math.random() * locations.length)]
      };
      
      setDetections(prev => [newDetection, ...prev.slice(0, 9)]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const cameras = [
    { id: 'CAM-01', name: 'Main Entrance', location: 'Building A - Front', status: 'active', stream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
    { id: 'CAM-02', name: 'Parking Lot', location: 'Zone B - West', status: 'active', stream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
    { id: 'CAM-03', name: 'Loading Bay', location: 'Warehouse C', status: 'active', stream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
    { id: 'CAM-04', name: 'Perimeter', location: 'North Fence', status: 'active', stream: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-blue-400" />
              <div>
                <h1 className="text-xl font-bold">SecureVision Pro</h1>
                <p className="text-sm text-slate-400">Advanced Surveillance System</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-sm font-mono">{currentTime.toLocaleTimeString()}</div>
              <div className="text-xs text-slate-400">{currentTime.toLocaleDateString()}</div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-400">System Online</span>
            </div>
            
            <Button variant="outline" size="sm" className="border-slate-700">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-80 border-r border-slate-800 bg-slate-900/30">
          {/* Stats */}
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-semibold mb-4">System Status</h2>
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-slate-800/50 border-slate-700 p-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="text-lg font-bold">4</div>
                    <div className="text-xs text-slate-400">Active Cameras</div>
                  </div>
                </div>
              </Card>
              
              <Card className="bg-slate-800/50 border-slate-700 p-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  <div>
                    <div className="text-lg font-bold">{detections.length}</div>
                    <div className="text-xs text-slate-400">Recent Alerts</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Recent Detections */}
          <div className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Live Detections
            </h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {detections.map((detection) => (
                <Card key={detection.id} className="bg-slate-800/30 border-slate-700 p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs border-orange-500 text-orange-400">
                          {detection.object}
                        </Badge>
                        <span className="text-xs text-slate-400">{detection.confidence}%</span>
                      </div>
                      <div className="text-sm font-medium">{detection.camera}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {detection.location}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        {detection.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Camera Grid */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Live Camera Feeds</h2>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" className="border-slate-700">
                  <Grid3X3 className="w-4 h-4 mr-2" />
                  Grid View
                </Button>
                <Button 
                  variant={isRecording ? "destructive" : "default"} 
                  size="sm"
                  onClick={() => setIsRecording(!isRecording)}
                >
                  {isRecording ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {isRecording ? 'Recording' : 'Stopped'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {cameras.map((camera) => (
                <Card 
                  key={camera.id} 
                  className={`bg-slate-900/50 border-slate-700 overflow-hidden cursor-pointer transition-all hover:border-blue-500 ${
                    selectedCamera === camera.id ? 'border-blue-500 ring-1 ring-blue-500/20' : ''
                  }`}
                  onClick={() => setSelectedCamera(camera.id)}
                >
                  <div className="aspect-video bg-black relative group">
                    <video
                      src={camera.stream}
                      autoPlay
                      loop
                      muted
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/60">
                      {/* Top Info */}
                      <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
                        <div>
                          <div className="text-white font-semibold text-sm">{camera.name}</div>
                          <div className="text-slate-300 text-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {camera.location}
                          </div>
                        </div>
                        <Badge className="bg-green-600 hover:bg-green-600">
                          <div className="w-1.5 h-1.5 bg-white rounded-full mr-1 animate-pulse"></div>
                          LIVE
                        </Badge>
                      </div>

                      {/* Bottom Controls */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                            <Volume2 className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                          <Maximize className="w-3 h-3" />
                        </Button>
                      </div>

                      {/* Recording Indicator */}
                      {isRecording && (
                        <div className="absolute top-3 right-3">
                          <div className="flex items-center gap-1 bg-red-600 px-2 py-1 rounded text-xs">
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            REC
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Detection Overlay */}
                    {detections.some(d => d.camera === camera.id) && (
                      <div className="absolute inset-0 border-2 border-red-500 animate-pulse">
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                          <div className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-semibold flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            DETECTION ACTIVE
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{camera.id}</div>
                        <div className="text-sm text-slate-400">1920x1080 • 30fps</div>
                      </div>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        Online
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalSurveillanceUI;