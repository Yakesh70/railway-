import { cn } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';
import { DetectionEvent, CameraConfig } from '@/types/detection';
import YouTubeEmbed from './YouTubeEmbed';
import ManualDetectionButton from './ManualDetectionButton';
import Hls from 'hls.js';

interface VideoFeedProps {
  camera: CameraConfig;
  time: string;
  fps: number;
  bitrate: string;
  detectionEvent?: DetectionEvent;
  onEdit?: () => void;
  onManualDetection?: () => void;
  onClick?: () => void;
  isDetailView?: boolean;
  isSelected?: boolean;
}

const VideoFeed = ({ camera, time, fps, bitrate, detectionEvent, onEdit, onManualDetection, onClick, isDetailView = false, isSelected = false }: VideoFeedProps) => {
  const [isBeeping, setIsBeeping] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isAlert = !!detectionEvent;

  useEffect(() => {
    if (detectionEvent) {
      setIsBeeping(true);
      setIsEnhancing(true);
      
      // Enhanced alert sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8MU6nl8LJoHgU7k9n0yH0pBSh+zPLaizsIGGS57OihUBELTKXh8bllHgU6kdnyz4EuBSuBzvLaizgIGWi77OmfUhALT6fl8LJpHwU7lNr0yH0qBSh/y/LaizsIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIGGO78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8bllHwU5kdnyz38wBSt/zPLajzwIF2O78+mjUxALTKXh8Q==');
      audio.play().catch(() => {});
      
      // Zoom enhancement effect
      setZoomLevel(1.15);
      
      const timer1 = setTimeout(() => setIsBeeping(false), 2000);
      const timer2 = setTimeout(() => {
        setIsEnhancing(false);
        setZoomLevel(1);
      }, 8000);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else {
      setZoomLevel(1);
      setIsEnhancing(false);
    }
  }, [detectionEvent]);

  return (
    <div
      data-camera-id={camera.id}
      onClick={onClick}
      className={cn(
        "relative rounded-lg overflow-hidden bg-black transition-all duration-500",
        isDetailView ? "aspect-video" : "aspect-video",
        "border-2",
        isAlert 
          ? "border-red-500 shadow-2xl shadow-red-500/70 scale-105" 
          : isSelected
          ? "border-blue-500 shadow-lg shadow-blue-500/50"
          : "border-slate-600 hover:border-blue-400",
        isEnhancing && "animate-pulse",
        !isDetailView && "cursor-pointer hover:scale-105"
      )}
      style={{
        transform: `scale(${isAlert ? 1.02 : 1})`,
        filter: isEnhancing ? 'brightness(1.2) contrast(1.3) saturate(1.4)' : 'none'
      }}
    >
      {/* Video Player with Enhancement */}
      <div 
        className="w-full h-full transition-transform duration-500"
        style={{ 
          transform: `scale(${zoomLevel})`,
          filter: isEnhancing ? 'brightness(1.1) contrast(1.2)' : 'none'
        }}
      >
        {camera.videoUrl.includes('youtube.com') || camera.videoUrl.includes('youtu.be') ? (
          <YouTubeEmbed 
            videoId={camera.videoUrl.includes('watch?v=') 
              ? camera.videoUrl.split('watch?v=')[1].split('&')[0]
              : camera.videoUrl.split('youtu.be/')[1]
            }
            className="object-cover"
          />
        ) : (
          <HLSVideo
            videoRef={videoRef}
            src={camera.videoUrl}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      
      {/* Enhanced Detection Overlay */}
      {detectionEvent && detectionEvent.boundingBox && (
        <>
          {/* Scanning Lines Effect */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-ping" 
                 style={{ top: '30%' }} />
            <div className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-yellow-500 to-transparent animate-ping" 
                 style={{ top: '70%', animationDelay: '0.5s' }} />
          </div>
          
          {/* Main Bounding Box */}
          <div 
            className="absolute border-2 border-red-500 bg-red-500/20 animate-pulse shadow-lg"
            style={{
              left: `${(detectionEvent.boundingBox.x / 400) * 100}%`,
              top: `${(detectionEvent.boundingBox.y / 300) * 100}%`,
              width: `${(detectionEvent.boundingBox.width / 400) * 100}%`,
              height: `${(detectionEvent.boundingBox.height / 300) * 100}%`,
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.8)'
            }}
          >
            {/* Corner Markers */}
            <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-yellow-400" />
            <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-yellow-400" />
            <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-yellow-400" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-yellow-400" />
            
            {/* Object Label */}
            <div className="absolute -top-8 left-0 bg-red-600 text-white px-3 py-1 text-xs font-bold rounded shadow-lg animate-bounce">
              🎯 {detectionEvent.targetObject.toUpperCase()}
            </div>
            
            {/* Confidence Badge */}
            <div className="absolute -top-8 right-0 bg-green-600 text-white px-2 py-1 text-xs font-bold rounded">
              {detectionEvent.confidence}%
            </div>
          </div>
          
          {/* Crosshair Center */}
          <div 
            className="absolute w-6 h-6 border border-yellow-400 rounded-full animate-ping"
            style={{
              left: `${((detectionEvent.boundingBox.x + detectionEvent.boundingBox.width/2) / 400) * 100}%`,
              top: `${((detectionEvent.boundingBox.y + detectionEvent.boundingBox.height/2) / 300) * 100}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div className="absolute inset-2 border border-red-500 rounded-full" />
          </div>
        </>
      )}

      {/* Enhanced Camera Info Header */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/90 to-transparent p-3 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              "text-white font-bold",
              isDetailView ? "text-base" : "text-sm"
            )}>
              {camera.name}
            </div>
            {isEnhancing && (
              <div className="bg-red-600 text-white text-xs px-2 py-1 rounded animate-pulse font-bold">
                ENHANCING
              </div>
            )}
            {!isDetailView && isSelected && (
              <div className="bg-blue-600 text-white text-xs px-2 py-1 rounded font-bold">
                SELECTED
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isDetailView && onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded transition-colors cursor-pointer"
              >
                ⚙️ EDIT
              </button>
            )}
            <div className={cn(
              "w-3 h-3 rounded-full border-2",
              camera.detectionPrompt.isActive 
                ? "bg-green-500 border-green-300 animate-pulse shadow-lg shadow-green-500/50" 
                : "bg-slate-500 border-slate-400"
            )} />
            <span className={cn(
              "text-xs font-medium",
              camera.detectionPrompt.isActive ? "text-green-300" : "text-slate-400"
            )}>
              {camera.detectionPrompt.isActive 
                ? `🤖 ${camera.detectionPrompt.targetObject.toUpperCase()}` 
                : '⚠️ OFF'
              }
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Alert Overlay */}
      {isAlert && (
        <div className="absolute top-12 right-3 z-10">
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-2xl border border-red-400">
            <div className="flex items-center gap-2 animate-pulse">
              <div className="w-2 h-2 bg-white rounded-full animate-ping" />
              <span>🚨 {detectionEvent?.targetObject.toUpperCase()} DETECTED</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Info Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 text-white/90">
            <span className="font-mono">{time}</span>
            <span>•</span>
            <span>{fps} FPS</span>
            <span>•</span>
            <span>{bitrate}</span>
          </div>
          {camera.isLive && (
            <div className="flex items-center gap-1 text-red-400">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="font-medium">LIVE</span>
            </div>
          )}
        </div>
      </div>

      {/* Manual Detection Button */}
      {onManualDetection && !isDetailView && (
        <ManualDetectionButton 
          camera={camera} 
          onDetection={onManualDetection}
        />
      )}

      {/* Enhanced Detection Info */}
      {detectionEvent && (
        <div className="absolute bottom-12 left-3 right-3 bg-gradient-to-r from-red-600/95 to-orange-600/95 backdrop-blur-sm px-4 py-3 rounded-lg border border-red-400 shadow-xl">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
              <span className="text-sm font-bold">
                📸 AI ENHANCED: {detectionEvent.targetObject.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-yellow-200">CONF:</span>
              <span className="text-sm font-bold bg-green-600 px-2 py-1 rounded shadow">
                {detectionEvent.confidence}%
              </span>
            </div>
          </div>
          <div className="text-xs text-yellow-200 mt-1 font-mono">
            {detectionEvent.timestamp.toLocaleTimeString()}
          </div>
        </div>
      )}
    </div>
  );
};

// HLS Video Component
interface HLSVideoProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  src: string;
  className?: string;
}

const HLSVideo = ({ videoRef, src, className }: HLSVideoProps) => {
  useEffect(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    
    if (src.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls();
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS Error:', data);
          if (data.fatal) {
            console.error('Fatal HLS error, cannot recover');
          }
        });
        
        hls.loadSource(src);
        hls.attachMedia(video);
        
        return () => {
          hls.destroy();
        };
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      }
    } else {
      video.src = src;
    }
    
    video.onerror = (e) => {
      console.error('Video error:', e);
    };
  }, [src, videoRef]);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className={className}
      />
      <div className="absolute inset-0 flex items-center justify-center text-white text-sm bg-black/50">
        <div className="text-center">
          <div className="mb-2">📡 Connecting to stream...</div>
          <div className="text-xs opacity-75">{src}</div>
        </div>
      </div>
    </>
  );
};

export default VideoFeed;