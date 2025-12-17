import { Shield, User, Clock } from 'lucide-react';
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
    <header className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6">
      {/* Left: Logo and Title */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AI Eye Guard</h1>
            <span className="text-sm text-slate-400">Surveillance System</span>
          </div>
        </div>
      </div>

      {/* Center: System Status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 font-medium text-sm">SYSTEM ONLINE</span>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg">
          <span className="text-slate-400 text-sm">Active Cameras:</span>
          <span className="text-white font-bold">4/4</span>
        </div>
      </div>

      {/* Right: Time and User */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-white">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="font-mono text-sm">{formatTime(currentTime)}</span>
        </div>
        
        <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-slate-300" />
        </div>
      </div>
    </header>
  );
};

export default MonitoringHeader;
