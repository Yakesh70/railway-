import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSimplePersonDetection } from '@/hooks/useSimplePersonDetection';
import { Train, Camera, UserCheck, Upload, Zap } from 'lucide-react';

const SimpleRailwayUI = () => {
  const [customVideo, setCustomVideo] = useState<string>('');
  const {
    detections,
    getActiveDetection,
    triggerManualDetection
  } = useSimplePersonDetection();

  const camera = {
    id: 'CAM-001',
    name: 'Railway Security Camera',
    location: 'Platform Area'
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
    <div className="min-h-screen bg-slate-950 text-white p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Train className="w-10 h-10 text-blue-400" />
          <h1 className="text-3xl font-bold">Southern Railway Security</h1>
        </div>
        <p className="text-slate-400">AI-Powered Person Detection System</p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Camera Feed */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-900/50 border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-blue-400" />
                  <span className="font-semibold">{camera.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-red-400 font-medium">LIVE</span>
                </div>
              </div>
            </div>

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
                <div className="absolute inset-0 border-4 border-green-500 animate-pulse">
                  <div className="absolute inset-0 bg-green-500/10">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-3 animate-bounce">
                        <UserCheck className="w-6 h-6" />
                        PERSON DETECTED - {activeDetection.confidence}%
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="p-4 bg-slate-800/50">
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
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Video
                </Button>
                
                <Button
                  onClick={() => triggerManualDetection(camera.id, camera.name, camera.location)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Detect Person
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Detection Results */}
        <div className="space-y-6">
          {/* Stats */}
          <Card className="bg-slate-900/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-green-400" />
              Detection Stats
            </h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">{detections.length}</div>
              <div className="text-sm text-slate-400">Persons Detected</div>
            </div>
          </Card>

          {/* Recent Detections */}
          <Card className="bg-slate-900/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Detections</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {detections.length === 0 ? (
                <div className="text-center text-slate-400 py-8">
                  <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No detections yet</p>
                  <p className="text-sm">Upload video and click "Detect Person"</p>
                </div>
              ) : (
                detections.map((detection) => (
                  <div key={detection.id} className="bg-slate-800/50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-green-600 rounded-lg">
                        <UserCheck className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-green-400">Person Detected</div>
                        <div className="text-sm text-slate-300">{detection.location}</div>
                        <div className="text-xs text-slate-400">
                          {detection.timestamp.toLocaleString()}
                        </div>
                        <div className="text-xs text-green-400 mt-1">
                          Confidence: {detection.confidence}%
                        </div>
                        {detection.capturedImage && (
                          <img
                            src={detection.capturedImage}
                            alt="Detected Person"
                            className="w-full h-20 object-cover rounded mt-2 border border-slate-600"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SimpleRailwayUI;