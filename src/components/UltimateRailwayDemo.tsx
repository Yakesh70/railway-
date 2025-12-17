import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRealYOLODetection } from '@/hooks/useRealYOLODetection';
import { Train, Camera, UserCheck, Upload, Zap, Clock, MapPin, Database, CheckCircle, FileDown, FileSpreadsheet, TrendingUp } from 'lucide-react';
import { exportToExcel, exportToPDF } from '@/utils/exportReport';

const UltimateRailwayDemo = () => {
  const [customVideo, setCustomVideo] = useState<string>('');
  const {
    detections,
    getActiveDetection,
    triggerManualDetection,
    isModelLoading,
    modelReady
  } = useRealYOLODetection();

  const camera = {
    id: 'CAM-001',
    name: 'Platform Security Camera',
    location: 'Platform 1 - Southern Railway'
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomVideo(url);
    }
  };

  const activeDetection = getActiveDetection(camera.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Professional Header */}
      <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg">
                <Train className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                  Southern Railway Security System
                </h1>
                <p className="text-slate-400 text-sm">AI-Powered Person Detection & Enhancement</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                isModelLoading ? 'bg-orange-600/20 border border-orange-600/30' :
                modelReady ? 'bg-green-600/20 border border-green-600/30' :
                'bg-red-600/20 border border-red-600/30'
              }`}>
                <div className={`w-2 h-2 rounded-full animate-pulse ${
                  isModelLoading ? 'bg-orange-500' :
                  modelReady ? 'bg-green-500' :
                  'bg-red-500'
                }`}></div>
                <span className={`text-sm font-medium ${
                  isModelLoading ? 'text-orange-400' :
                  modelReady ? 'text-green-400' :
                  'text-red-400'
                }`}>
                  {isModelLoading ? 'Loading YOLO Model...' :
                   modelReady ? 'YOLO AI Active' :
                   'Model Error'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Camera Feed - Large */}
          <div className="lg:col-span-2 space-y-6">
            {/* Camera Card */}
            <Card className="bg-slate-900/50 border-slate-700/50 overflow-hidden shadow-2xl">
              {/* Camera Header */}
              <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600/20 rounded-lg">
                      <Camera className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{camera.name}</h3>
                      <p className="text-sm text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {camera.location}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-red-600 hover:bg-red-600 text-white font-semibold px-3 py-1">
                    <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                    LIVE
                  </Badge>
                </div>
              </div>

              {/* Video Display */}
              <div className="relative aspect-video bg-black">
                <video
                  data-camera-id={camera.id}
                  src={customVideo || 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4'}
                  autoPlay
                  loop
                  muted
                  className="w-full h-full object-cover"
                  crossOrigin="anonymous"
                />

                {/* Detection Overlay */}
                {activeDetection && (
                  <div className="absolute inset-0">
                    {/* Green Border */}
                    <div className="absolute inset-0 border-[6px] border-green-500 animate-pulse shadow-[0_0_30px_rgba(34,197,94,0.5)]"></div>
                    
                    {/* Detection Alert */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 shadow-2xl animate-bounce">
                        <UserCheck className="w-8 h-8" />
                        <div>
                          <div className="text-xl">PERSON DETECTED</div>
                          <div className="text-sm opacity-90">Confidence: {activeDetection.confidence}%</div>
                        </div>
                      </div>
                    </div>

                    {/* Corner Markers */}
                    <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-yellow-400"></div>
                    <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-yellow-400"></div>
                    <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-yellow-400"></div>
                    <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-yellow-400"></div>
                  </div>
                )}

                {/* Recording Indicator */}
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-white font-medium">RECORDING</span>
                </div>
              </div>

              {/* Control Panel */}
              <div className="px-6 py-5 bg-slate-800/30">
                <div className="flex items-center justify-center gap-4">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                    id="video-upload"
                  />
                  <Button
                    onClick={() => document.getElementById('video-upload')?.click()}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-6 text-base shadow-lg"
                    size="lg"
                  >
                    <Upload className="w-5 h-5 mr-2" />
                    Upload CCTV Video
                  </Button>
                  
                  <Button
                    onClick={() => triggerManualDetection(camera.id, camera.name, camera.location)}
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-8 py-6 text-base shadow-lg"
                    size="lg"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Detect & Enhance Person
                  </Button>
                  
                  <Button
                    onClick={() => exportToExcel(detections)}
                    disabled={detections.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-6 text-base shadow-lg"
                    size="lg"
                  >
                    <FileSpreadsheet className="w-5 h-5 mr-2" />
                    Export Excel
                  </Button>
                  
                  <Button
                    onClick={() => exportToPDF(detections)}
                    disabled={detections.length === 0}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-6 text-base shadow-lg"
                    size="lg"
                  >
                    <FileDown className="w-5 h-5 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </div>
            </Card>

            {/* Live Statistics */}
            <Card className="bg-slate-900/50 border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                Live Statistics
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{detections.length}</div>
                  <div className="text-xs text-slate-400">Total Today</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">
                    {detections.length > 0 ? Math.round(detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length) : 0}%
                  </div>
                  <div className="text-xs text-slate-400">Avg Confidence</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {detections.length > 0 ? new Date(detections[0].timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </div>
                  <div className="text-xs text-slate-400">Last Detection</div>
                </div>
              </div>
            </Card>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <Card className="bg-slate-900/50 border-slate-700/50 p-4 text-center">
                <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <div className="text-sm font-medium">Auto Detection</div>
                <div className="text-xs text-slate-400">Real-time AI</div>
              </Card>
              <Card className="bg-slate-900/50 border-slate-700/50 p-4 text-center">
                <Camera className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <div className="text-sm font-medium">HD Enhancement</div>
                <div className="text-xs text-slate-400">Image Quality</div>
              </Card>
              <Card className="bg-slate-900/50 border-slate-700/50 p-4 text-center">
                <Database className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <div className="text-sm font-medium">Data Storage</div>
                <div className="text-xs text-slate-400">Secure Logs</div>
              </Card>
            </div>
          </div>

          {/* Sidebar - Detection Results */}
          <div className="space-y-6">
            {/* Stats Card */}
            <Card className="bg-gradient-to-br from-green-600/20 to-green-700/20 border-green-600/30 p-6">
              <div className="text-center">
                <UserCheck className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <div className="text-4xl font-bold text-green-400 mb-1">{detections.length}</div>
                <div className="text-sm text-slate-300 font-medium">Persons Detected</div>
                <div className="text-xs text-slate-400 mt-2">Total detections today</div>
              </div>
            </Card>

            {/* Detection History */}
            <Card className="bg-slate-900/50 border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                Detection History
              </h3>
              
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {detections.length === 0 ? (
                  <div className="text-center py-12">
                    <UserCheck className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400 mb-2">No detections yet</p>
                    <p className="text-sm text-slate-500">Upload video and click detect</p>
                  </div>
                ) : (
                  detections.map((detection, index) => (
                    <Card key={detection.id} className="bg-slate-800/50 border-slate-700/50 p-4 hover:bg-slate-800/70 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-600 rounded-lg flex-shrink-0">
                          <UserCheck className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className="bg-green-600/20 text-green-400 border-green-600/30">
                              Detection #{detections.length - index}
                            </Badge>
                            <span className="text-xs text-green-400 font-semibold">
                              {detection.confidence}%
                            </span>
                          </div>
                          <div className="text-sm text-slate-300 mb-1">
                            {detection.location}
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mb-3">
                            <Clock className="w-3 h-3" />
                            {detection.timestamp.toLocaleString()}
                          </div>
                          {detection.capturedImage && (
                            <div className="relative">
                              <img
                                src={detection.capturedImage}
                                alt="Detected Person"
                                className="w-full h-24 object-cover rounded-lg border-2 border-green-600/30"
                              />
                              <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded font-semibold">
                                ENHANCED
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UltimateRailwayDemo;