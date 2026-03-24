
import React, { useState, useEffect } from 'react';
import { AgentConfig, AgentFinding, AgentInstruction, WatchedMetric } from '../../types.ts';
import { api } from '../../services/api.ts';
import AgentInstructionsEditor from './AgentInstructionsEditor.tsx';
import AgentRulesList from './AgentRulesList.tsx';
import WatchThisButton from './WatchThisButton.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Bell, History, Play, Settings, CheckCircle, AlertTriangle, TrendingUp, Calendar, MessageSquare, ArrowLeft } from 'lucide-react';

interface AgentPageProps {
  user: { id: string; email: string };
  onBack: () => void;
}

const AgentPage: React.FC<AgentPageProps> = ({ user, onBack }) => {
  const [config, setConfig] = useState<AgentConfig | null>(null);
  const [findings, setFindings] = useState<AgentFinding[]>([]);
  const [instructions, setInstructions] = useState<AgentInstruction | null>(null);
  const [watched, setWatched] = useState<WatchedMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [cfg, fnd, inst, wtch] = await Promise.all([
        api.agent.getConfig(user.id),
        api.agent.getFindings(user.id),
        api.agent.getInstructions(user.id),
        api.agent.getWatched(user.id)
      ]);
      setConfig(cfg);
      setFindings(fnd);
      setInstructions(inst);
      setWatched(wtch);
    } catch (e) {
      console.error("Failed to load agent data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAgent = async () => {
    if (!config) return;
    const newEnabled = !config.isEnabled;
    await api.agent.updateConfig(user.id, { ...config, isEnabled: newEnabled });
    setConfig({ ...config, isEnabled: newEnabled });
  };

  const handleRunNow = async () => {
    setIsRunning(true);
    try {
      await api.agent.runNow(user.id);
      await loadData();
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">Syncing Autopilot</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-300 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="h-20 px-10 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-xl z-50">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all ${config?.isEnabled ? 'bg-indigo-600 shadow-indigo-600/20' : 'bg-gray-800'}`}>
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight italic">Autopilot</h1>
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${config?.isEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`}></span>
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">{config?.isEnabled ? 'Active Monitoring' : 'Paused'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleRunNow}
            disabled={isRunning}
            className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isRunning ? <div className="w-3 h-3 border-t-2 border-white rounded-full animate-spin"></div> : <Play size={14} />}
            Run Now
          </button>
          <button 
            onClick={handleToggleAgent}
            className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${config?.isEnabled ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700'}`}
          >
            {config?.isEnabled ? 'Pause Autopilot' : 'Activate Autopilot'}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-10 py-12">
        <div className="grid grid-cols-12 gap-10">
          {/* Left Column: Instructions & Rules */}
          <div className="col-span-12 lg:col-span-7 space-y-10">
            <section className="glass-card rounded-[32px] border border-white/5 overflow-hidden">
              <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} className="text-indigo-400" />
                  <h2 className="text-sm font-black uppercase tracking-widest text-white italic">Agent Instructions</h2>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Version {instructions?.version || 1}</span>
                  <button className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-300 tracking-widest flex items-center gap-1">
                    <History size={12} /> History
                  </button>
                </div>
              </div>
              <div className="p-8">
                <AgentInstructionsEditor 
                  userId={user.id} 
                  initialText={instructions?.rawText || ''} 
                  onSave={loadData}
                />
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500 italic">Latest Briefings</h2>
                <button className="text-[9px] font-black uppercase text-gray-600 hover:text-white tracking-widest">View All Findings</button>
              </div>
              <div className="space-y-4">
                {findings.length === 0 ? (
                  <div className="p-12 text-center rounded-[32px] border border-dashed border-white/10">
                    <p className="text-gray-600 italic font-medium">No briefings generated yet. Activate autopilot or run manually.</p>
                  </div>
                ) : (
                  findings.map(finding => (
                    <motion.div 
                      key={finding.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card rounded-[32px] border border-white/5 p-8 hover:border-white/10 transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[8px] font-black uppercase tracking-widest">Weekly Briefing</span>
                            <span className="text-[10px] text-gray-500 font-medium">{new Date(finding.createdAt * 1000).toLocaleDateString()}</span>
                          </div>
                          <h3 className="text-xl font-bold text-white tracking-tight italic">{finding.title}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                          <TrendingUp size={18} className="text-gray-400 group-hover:text-white" />
                        </div>
                      </div>
                      <div className="space-y-3 mb-8">
                        {finding.summary.split('\n').map((line, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                            <p className="text-sm text-gray-400 font-medium leading-relaxed">{line}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 pt-6 border-t border-white/5">
                        <button className="px-6 py-2 rounded-lg bg-white/5 text-[9px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all">View Full Report</button>
                        <div className="ml-auto flex gap-4">
                          <button className="text-gray-600 hover:text-emerald-500 transition-colors"><CheckCircle size={16} /></button>
                          <button className="text-gray-600 hover:text-red-500 transition-colors"><AlertTriangle size={16} /></button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Rules & Metrics */}
          <div className="col-span-12 lg:col-span-5 space-y-10">
            <section className="glass-card rounded-[32px] border border-white/5 p-8">
              <div className="flex items-center gap-3 mb-8">
                <Settings size={18} className="text-emerald-400" />
                <h2 className="text-sm font-black uppercase tracking-widest text-white italic">Active Rules</h2>
              </div>
              <AgentRulesList rules={instructions?.parsedRules || []} />
            </section>

            <section className="space-y-6">
               <div className="flex items-center justify-between">
                  <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500 italic">Watched Metrics</h2>
                  <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 hover:text-white hover:bg-indigo-600 transition-all">
                    <Play size={12} className="rotate-90" />
                  </button>
               </div>
               <div className="grid grid-cols-1 gap-4">
                  {watched.length === 0 ? (
                    <div className="p-10 text-center rounded-[32px] bg-white/[0.02] border border-white/5">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">No metrics watched yet</p>
                    </div>
                  ) : (
                    watched.map(metric => (
                      <div key={metric.id} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:bg-white/[0.05] transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                            <TrendingUp size={18} />
                          </div>
                          <div>
                            <h4 className="text-xs font-black uppercase tracking-widest text-white">{metric.metricName}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold text-gray-500 italic">Threshold: {metric.alertThreshold}%</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                           <div className="text-lg font-bold text-white tracking-tight italic">{metric.lastValue || '—'}</div>
                           <div className="text-[9px] font-black uppercase text-emerald-500 tracking-widest">+8.2%</div>
                        </div>
                      </div>
                    ))
                  )}
               </div>
            </section>

            <section className="glass-card rounded-[32px] border border-white/5 p-8 bg-indigo-600/5">
              <div className="flex items-center gap-3 mb-6">
                <Bell size={18} className="text-indigo-400" />
                <h2 className="text-sm font-black uppercase tracking-widest text-white italic">Delivery Settings</h2>
              </div>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Briefing Time</span>
                  <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-xs font-bold text-white">{config?.briefingTime} {config?.timezone}</div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Method</span>
                  <div className="flex gap-2">
                    {['email', 'whatsapp'].map(m => (
                      <button key={m} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${config?.deliveryMethod === m || config?.deliveryMethod === 'both' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-500'}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AgentPage;
