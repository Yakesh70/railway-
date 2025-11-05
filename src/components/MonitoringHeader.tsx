import { Search, Shield, User, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

const MonitoringHeader = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <header className="h-20 bg-card border-b border-border flex items-center justify-between px-8">
      {/* Left: Logo and Title */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary-foreground" />
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-foreground">Sentinel AI</h1>
            <span className="text-lg text-muted-foreground font-medium">Monitoring</span>
          </div>
        </div>
      </div>

      {/* Right: Search, Status, User, Time */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-sm">
          <Search className="w-5 h-5 text-muted-foreground" />
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">System:</span>
          <span className="text-success font-semibold">GREEN</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-foreground" />
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <Clock className="w-4 h-4" />
            {formatTime(currentTime)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default MonitoringHeader;
