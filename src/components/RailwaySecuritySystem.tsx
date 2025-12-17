import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSimplePersonDetection } from '@/hooks/useSimplePersonDetection';
import { 
  Shield, 
  Train, 
  AlertTriangle, 
  Users, 
  Camera,
  MapPin,
  Clock,
  Activity,
  Zap,
  Phone,
  Settings,
  Download,
  Play,
  Pause,
  Volume2,
  Maximize2,
  Eye,
  UserCheck,
  Package,
  Car,
  Image,
  Database
} from 'lucide-react';

interface SecurityAlert {
  id: string;
  type: 'intrusion' | 'unattended_bag' | 'crowd_detection' | 'vehicle' | 'suspicious_activity';
  location: string;
  camera: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  confidence: number;
}

const RailwaySecuritySystem = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('CAM-001');
  const [isRecording, setIsRecording] = useState(true);
  const [systemStatus, setSystemStatus] = useState('OPERATIONAL');
  const [customVideos, setCustomVideos] = useState<{[key: string]: string}>({});
  
  // Person Detection & Enhancement System
  const {
    detections,
    activeDetections,
    isModelLoading,
    modelReady,
    isDetecting,
    startDetection,
    stopDetection,
    getActiveDetection,
    triggerManualDetection,
    getStoredDetections
  } = useSimplePersonDetection();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulate railway security alerts
  useEffect(() => {
    const alertTypes = [
      { type: 'intrusion', desc: 'Unauthorized person detected on platform', severity: 'high' },
      { type: 'unattended_bag', desc: 'Unattended baggage detected', severity: 'critical' },
      { type: 'crowd_detection', desc: 'Crowd density exceeding safe limits', severity: 'medium' },
      { type: 'vehicle', desc: 'Unauthorized vehicle in restricted area', severity: 'high' },
      { type: 'suspicious_activity', desc: 'Suspicious behavior pattern detected', severity: 'medium' }
    ];

    const interval = setInterval(() => {
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      const locations = ['Platform 1', 'Platform 2', 'Main Entrance', 'Parking Area', 'Waiting Hall', 'Track Side'];
      const cameras = ['CAM-001', 'CAM-002', 'CAM-003', 'CAM-004'];
      
      const newAlert: SecurityAlert = {
        id: Date.now().toString(),
        type: alertType.type as any,
        location: locations[Math.floor(Math.random() * locations.length)],
        camera: cameras[Math.floor(Math.random() * cameras.length)],
        timestamp: new Date(),
        severity: alertType.severity as any,
        description: alertType.desc,
        confidence: Math.floor(Math.random() * 20) + 80
      };
      
      setAlerts(prev => [newAlert, ...prev.slice(0, 9)]);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const cameras = [
    { 
      id: 'CAM-001', 
      name: 'Platform 1 - Main Security Camera', 
      location: 'Platform 1', 
      zone: 'Passenger Area',
      stream: 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4',
      status: 'active'
    }
  ];

  // Start detection system when component mounts
  useEffect(() => {
    if (modelReady) {
      startDetection(cameras);
    }
    return () => stopDetection();
  }, [modelReady, startDetection, stopDetection]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-600 text-white';
      case 'medium': return 'bg-yellow-600 text-white';
      case 'low': return 'bg-blue-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'intrusion': return <UserCheck className="w-4 h-4" />;
      case 'unattended_bag': return <Package className="w-4 h-4" />;
      case 'crowd_detection': return <Users className="w-4 h-4" />;
      case 'vehicle': return <Car className="w-4 h-4" />;
      case 'suspicious_activity': return <Eye className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 bg-gradient-to-r from-blue-900/20 to-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Train className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Southern Railway Security</h1>
                <p className="text-sm text-slate-300">AI-Powered Surveillance & Threat Detection System</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-lg font-mono font-bold">{currentTime.toLocaleTimeString()}</div>
              <div className="text-sm text-slate-400">{currentTime.toLocaleDateString('en-IN')}</div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-400 font-semibold">SYSTEM {systemStatus}</span>
              </div>
              
              <Button variant="outline" size="sm" className="border-slate-600 hover:border-blue-500">
                <Phone className="w-4 h-4 mr-2" />
                Emergency
              </Button>
              
              <Button variant="outline" size="sm" className="border-slate-600">
                <Settings className="w-4 h-4 mr-2" />
                Control
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Control Panel Sidebar */}
        <div className="w-96 border-r border-slate-800 bg-slate-900/30">
          {/* System Stats */}
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" />
              Security Overview
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-slate-800/50 border-slate-700 p-4">
                <div className="flex items-center gap-3">
                  <Camera className="w-5 h-5 text-blue-400" />
                  <div>
                    <div className="text-2xl font-bold">1</div>
                    <div className="text-xs text-slate-400">Active Camera</div>
                  </div>
                </div>
              </Card>
              
              <Card className="bg-slate-800/50 border-slate-700 p-4">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-2xl font-bold">{detections.length}</div>
                    <div className="text-xs text-slate-400">Person Detections</div>
                  </div>
                </div>
              </Card>
            </div>
            
            {/* AI Status */}
            <div className="mt-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    isDetecting ? 'bg-green-500 animate-pulse' : 
                    modelReady ? 'bg-blue-500' : 'bg-orange-500'
                  }`}></div>
                  <span className="text-sm font-medium">
                    {isModelLoading ? 'Loading AI Model...' : 
                     isDetecting ? 'Scanning for Persons...' :
                     modelReady ? 'AI Ready - Upload Video' : 'AI Model Error'}
                  </span>
                </div>
                <Badge variant="outline" className={
                  isDetecting ? 'border-green-500 text-green-400' :
                  modelReady ? 'border-blue-500 text-blue-400' : 
                  'border-orange-500 text-orange-400'
                }>
                  {isDetecting ? 'SCANNING' : modelReady ? 'READY' : 'LOADING'}
                </Badge>
              </div>
              {isDetecting && (
                <div className="mt-2 text-xs text-green-400 flex items-center gap-1">
                  <div className="w-1 h-1 bg-green-400 rounded-full animate-ping"></div>
                  Detecting persons every 0.5 seconds...
                </div>
              )}
            </div>
            
            {/* Debug Panel */}
            <div className="mt-4 p-3 bg-slate-800/20 rounded-lg border border-slate-600">
              <h4 className="text-xs font-semibold mb-2 text-slate-300">Debug Info</h4>
              <div className="text-xs text-slate-400 space-y-1">
                <div>System Ready: ✅</div>
                <div>Auto-Detection: {isDetecting ? '✅ Every 5 seconds' : '❌'}</div>
                <div>Total Detections: {detections.length}</div>
                <div>Active Detections: {activeDetections.size}</div>
              </div>
              <div className="mt-2 space-y-2">
                <div className="text-xs text-green-400">
                  💡 Click "🔍 Detect Now" or wait for auto-detection
                </div>
                <Button 
                  size="sm" 
                  className="h-6 text-xs bg-purple-600 hover:bg-purple-700"
                  onClick={() => {
                    const videos = document.querySelectorAll('video');
                    const videoWithId = document.querySelector('[data-camera-id="CAM-001"] video');
                    
                    console.log('🎥 Video Debug:', {
                      totalVideos: videos.length,
                      videoWithId: !!videoWithId,
                      firstVideoSrc: videos[0]?.src,
                      firstVideoReady: videos[0]?.readyState
                    });
                    
                    alert(`Videos found: ${videos.length}\nVideo with ID: ${!!videoWithId}\nFirst video ready: ${videos[0]?.readyState >= 2 ? 'Yes' : 'No'}`);
                  }}
                >
                  🔍 Test Video
                </Button>
              </div>
            </div>
          </div>

          {/* Live Person Detections */}
          <div className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-green-400" />
              Live Person Detections
            </h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {detections.map((detection) => (
                <Card key={detection.id} className="bg-slate-800/40 border-slate-700 p-4 hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-green-600">
                      <UserCheck className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs border-green-400 text-green-400">
                          PERSON DETECTED
                        </Badge>
                        <span className="text-xs text-slate-400">{detection.confidence}%</span>
                      </div>
                      <div className="text-sm font-medium text-white mb-1">{detection.cameraName}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                        <MapPin className="w-3 h-3" />
                        {detection.location}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mb-2">
                        <Clock className="w-3 h-3" />
                        {detection.timestamp.toLocaleTimeString()}
                      </div>
                      {detection.capturedImage && (
                        <div className="mt-2">
                          <img 
                            src={detection.capturedImage} 
                            alt="Captured Person" 
                            className="w-full h-20 object-cover rounded border border-slate-600"
                          />
                          <div className="flex items-center gap-1 mt-1 text-xs text-green-400">
                            <Image className="w-3 h-3" />
                            Enhanced & Captured
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            
            {/* Data Storage Info */}
            <div className="mt-4 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Database className="w-3 h-3" />
                <span>All detections stored with timestamp, location & enhanced images</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Camera Display */}
        <div className="flex-1">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Live Camera Surveillance</h2>
              <div className="flex items-center gap-4">
                <Button 
                  variant={isRecording ? "destructive" : "default"} 
                  size="sm"
                  onClick={() => setIsRecording(!isRecording)}
                  className="font-semibold"
                >
                  {isRecording ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {isRecording ? 'Recording All' : 'Start Recording'}
                </Button>
                <Button variant="outline" size="sm" className="border-slate-600">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setCustomVideos(prev => ({ ...prev, [selectedCamera]: url }));
                    }
                  }}
                  className="hidden"
                  id="video-upload"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-slate-600"
                  onClick={() => document.getElementById('video-upload')?.click()}
                >
                  📹 Upload Video
                </Button>
                <Button 
                  variant="default" 
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => triggerManualDetection(cameras[0].id, cameras[0].name, cameras[0].location)}
                >
                  🔍 Detect Now
                </Button>
              </div>
            </div>

            <div className="flex justify-center">
              {cameras.map((camera) => (
                <Card 
                  key={camera.id} 
                  className={`bg-slate-900/50 border-slate-700 overflow-hidden cursor-pointer transition-all hover:border-blue-500 w-full max-w-4xl ${
                    selectedCamera === camera.id ? 'border-blue-500 ring-2 ring-blue-500/20' : ''
                  }`}
                  onClick={() => setSelectedCamera(camera.id)}
                >
                  <div className="aspect-video bg-black relative group">
                    <video
                      data-camera-id={camera.id}
                      src={customVideos[camera.id] || camera.stream}
                      autoPlay
                      loop
                      muted
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                    
                    {/* Professional Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/70">
                      {/* Top Info Bar */}
                      <div className="absolute top-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-white font-bold text-sm">{camera.name}</div>
                            <div className="text-slate-300 text-xs flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {camera.location} • {camera.zone}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-red-600 hover:bg-red-600 text-white font-bold">
                              <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
                              LIVE
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Person Detection Overlay */}
                      {getActiveDetection(camera.id) && (
                        <div className="absolute inset-0 border-4 border-green-500 animate-pulse">
                          {/* Enhancement Effect */}
                          <div className="absolute inset-0 bg-green-500/10 backdrop-blur-[1px]">
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <div className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 animate-bounce">
                                <UserCheck className="w-5 h-5" />
                                PERSON DETECTED & ENHANCED
                              </div>
                            </div>
                            
                            {/* Bounding Box */}
                            {(() => {
                              const detection = getActiveDetection(camera.id);
                              if (detection) {
                                return (
                                  <div 
                                    className="absolute border-2 border-yellow-400 bg-yellow-400/20"
                                    style={{
                                      left: `${(detection.boundingBox.x / 640) * 100}%`,
                                      top: `${(detection.boundingBox.y / 480) * 100}%`,
                                      width: `${(detection.boundingBox.width / 640) * 100}%`,
                                      height: `${(detection.boundingBox.height / 480) * 100}%`,
                                    }}
                                  >
                                    <div className="absolute -top-6 left-0 bg-yellow-400 text-black px-2 py-1 text-xs font-bold rounded">
                                      PERSON {detection.confidence}%
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            })()
                            }
                          </div>
                        </div>
                      )}

                      {/* Bottom Control Bar */}
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-white text-sm font-mono">{camera.id}</div>
                            <div className="text-slate-300 text-xs">1920×1080 • 30fps • H.264</div>
                            {isRecording && (
                              <div className="flex items-center gap-1 text-red-400 text-xs">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                REC
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                              <Volume2 className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                              <Maximize2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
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

export default RailwaySecuritySystem;