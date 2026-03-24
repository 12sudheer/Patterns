
import React, { useState } from 'react';
import { Eye, Check, Bell } from 'lucide-react';
import { api } from '../../services/api.ts';

interface WatchThisButtonProps {
  userId: string;
  metricName: string;
  sourceType: string;
  sourceId?: string;
}

const WatchThisButton: React.FC<WatchThisButtonProps> = ({ userId, metricName, sourceType, sourceId }) => {
  const [isWatching, setIsWatching] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const [threshold, setThreshold] = useState(10);

  const handleWatch = async () => {
    await api.agent.watchMetric(userId, {
      metricName,
      sourceType,
      sourceId,
      alertThreshold: threshold,
      alertDirection: 'both'
    });
    setIsWatching(true);
    setShowPopover(false);
  };

  return (
    <div className="relative">
      <button 
        onClick={() => !isWatching && setShowPopover(!showPopover)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${isWatching ? 'bg-emerald-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-indigo-600 hover:text-white hover:shadow-lg hover:shadow-indigo-600/20'}`}
      >
        {isWatching ? <Check size={12} /> : <Eye size={12} />}
        {isWatching ? 'Watching' : 'Watch This'}
      </button>

      {showPopover && (
        <div className="absolute top-10 right-0 w-64 bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3 mb-4">
            <Bell size={16} className="text-indigo-400" />
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Set Alert Threshold</h4>
          </div>
          <p className="text-[10px] text-gray-500 mb-6 italic leading-relaxed">Alert me if {metricName} changes by more than {threshold}%</p>
          <input 
            type="range" 
            min="1" 
            max="50" 
            value={threshold} 
            onChange={(e) => setThreshold(parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-indigo-500 mb-6"
          />
          <div className="flex items-center justify-between mb-8">
            <span className="text-[10px] font-bold text-gray-400">1%</span>
            <span className="text-sm font-black text-indigo-400 italic">{threshold}%</span>
            <span className="text-[10px] font-bold text-gray-400">50%</span>
          </div>
          <button 
            onClick={handleWatch}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            Confirm & Watch
          </button>
        </div>
      )}
    </div>
  );
};

export default WatchThisButton;
