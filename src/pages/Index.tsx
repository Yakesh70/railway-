import MonitoringHeader from '@/components/MonitoringHeader';
import FiltersSidebar from '@/components/FiltersSidebar';
import IncidentsSidebar from '@/components/IncidentsSidebar';
import VideoFeed from '@/components/VideoFeed';
import PlaybackControls from '@/components/PlaybackControls';

// Demo surveillance video URLs from various sources
const demoVideos = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
];

interface VideoCamera {
  id: string;
  videoUrl: string;
  time: string;
  fps: number;
  bitrate: string;
  isAlert: boolean;
  anomalyType?: string;
  confidence?: number;
}

const Index = () => {
  const cameras: VideoCamera[] = [
    {
      id: '1',
      videoUrl: demoVideos[0],
      time: '09:34:22',
      fps: 20,
      bitrate: '2.4 Mbps',
      isAlert: false,
    },
    {
      id: '2',
      videoUrl: demoVideos[1],
      time: '09:34:22',
      fps: 20,
      bitrate: '2.4 Mbps',
      isAlert: true,
      anomalyType: 'Person',
      confidence: 92,
    },
    {
      id: '3',
      videoUrl: demoVideos[2],
      time: '09:34:22',
      fps: 20,
      bitrate: '2.4 Mbps',
      isAlert: false,
    },
    {
      id: '4',
      videoUrl: demoVideos[3],
      time: '09:34:22',
      fps: 30,
      bitrate: '3.10M',
      isAlert: false,
    },
  ];

  return (
    <div className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <MonitoringHeader />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <FiltersSidebar />

        {/* Center: Video Grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4 h-full">
              {cameras.map((camera) => (
                <VideoFeed
                  key={camera.id}
                  videoUrl={camera.videoUrl}
                  time={camera.time}
                  fps={camera.fps}
                  bitrate={camera.bitrate}
                  isAlert={camera.isAlert}
                  anomalyType={camera.anomalyType}
                  confidence={camera.confidence}
                />
              ))}
            </div>
          </div>

          {/* Playback Controls */}
          <PlaybackControls />
        </div>

        {/* Right Sidebar */}
        <IncidentsSidebar />
      </div>
    </div>
  );
};

export default Index;
