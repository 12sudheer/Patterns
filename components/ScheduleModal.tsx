
import React, { useState, useEffect } from 'react';
import { ScheduleConfig } from '../types.ts';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: ScheduleConfig) => void;
  initialConfig?: ScheduleConfig;
  projectName: string;
}

const ScheduleModal: React.FC<ScheduleModalProps> = ({ isOpen, onClose, onSave, initialConfig, projectName }) => {
  const [config, setConfig] = useState<ScheduleConfig>(initialConfig || {
    enabled: true,
    name: `Aug-7-2025-09:35:28 - Daily Run`,
    timezone: 'Pacific Time (DST)',
    frequency: 'daily',
    hour: '9',
    minute: '00',
    period: 'AM'
  });

  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen && !initialConfig) {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).replace(/ /g, '-');
      const timeStr = now.toTimeString().split(' ')[0];
      setConfig(prev => ({
        ...prev,
        name: `${dateStr}-${timeStr} - Daily Run`
      }));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const getSummary = () => {
    const freqLabel = config.frequency === 'daily' ? 'Every day' : (config.frequency === 'weekly' ? 'Every week' : 'Every month');
    return `The notebook will be scheduled for ${freqLabel} at ${config.hour}:${config.minute} ${config.period} (${config.timezone})`;
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-lg bg-white rounded-[24px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 text-slate-800">
        {/* Header (Light Theme for strict UI adherence) */}
        <div className="px-8 py-6 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <i className="far fa-clock text-slate-600 text-xl"></i>
              <h2 className="text-xl font-medium text-slate-700">Schedule "{config.name.split(' - ')[0]}"</h2>
           </div>
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <i className="fas fa-times"></i>
           </button>
        </div>

        {/* Content */}
        <div className="px-8 pb-8 space-y-6">
           {/* Enable Schedule Toggle */}
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700">Enable Schedule</span>
                <i className="fas fa-info-circle text-slate-400 text-[10px] cursor-help"></i>
              </div>
              <button 
                onClick={() => setConfig({ ...config, enabled: !config.enabled })}
                className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${config.enabled ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${config.enabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
           </div>

           {/* Schedule Name */}
           <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500">Schedule Name</label>
              <input 
                type="text" 
                value={config.name}
                onChange={e => setConfig({ ...config, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
           </div>

           {/* Timezone */}
           <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500">Timezone</label>
              <div className="relative">
                <select 
                  value={config.timezone}
                  onChange={e => setConfig({ ...config, timezone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                >
                  <option value="Pacific Time (DST)">Pacific Time (DST)</option>
                  <option value="Eastern Time (DST)">Eastern Time (DST)</option>
                  <option value="UTC">UTC</option>
                </select>
                <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
              </div>
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <i className="fas fa-info-circle"></i> Currently in Daylight Saving Time (PDT)
              </p>
           </div>

           {/* Frequency Segmented Control */}
           <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500">Frequency</label>
              <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                 {['daily', 'weekly', 'monthly'].map(f => (
                   <button 
                    key={f}
                    onClick={() => setConfig({ ...config, frequency: f as any })}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-semibold capitalize transition-all ${config.frequency === f ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     {f}
                   </button>
                 ))}
              </div>
           </div>

           {/* Time Grid */}
           <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500">Hour</label>
                <div className="relative">
                  <select 
                    value={config.hour}
                    onChange={e => setConfig({ ...config, hour: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-3 text-sm appearance-none"
                  >
                    {Array.from({length: 12}).map((_, i) => (
                      <option key={i} value={String(i + 1)}>{i + 1}</option>
                    ))}
                  </select>
                  <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500">Minute</label>
                <div className="relative">
                  <select 
                    value={config.minute}
                    onChange={e => setConfig({ ...config, minute: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-3 text-sm appearance-none"
                  >
                    {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500">AM/PM</label>
                <div className="relative">
                  <select 
                    value={config.period}
                    onChange={e => setConfig({ ...config, period: e.target.value as 'AM' | 'PM' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-3 text-sm appearance-none"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                  <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
                </div>
              </div>
           </div>

           {/* Summary Textbox */}
           <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-600 leading-relaxed font-medium">
              {getSummary()}
           </div>

           {/* Actions */}
           <div className="flex items-center justify-between pt-4">
              <button 
                onClick={() => { setIsTesting(true); setTimeout(() => setIsTesting(false), 1500); }}
                className="px-5 py-2.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                {isTesting ? <i className="fas fa-spinner fa-spin"></i> : "Test Schedule"}
              </button>
              <div className="flex items-center gap-3">
                <button onClick={onClose} className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800">Cancel</button>
                <button 
                  onClick={handleSave}
                  className="px-8 py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                >
                  Save Schedule
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleModal;
