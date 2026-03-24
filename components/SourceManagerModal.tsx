
import React, { useState } from 'react';
import { DataSourceType, ConnectionConfig } from '../types.ts';
import { connectGoogleSheets, connectRestApi, discoverSqlSchema, finalizeSqlConnect } from '../services/dataService.ts';

interface SourceManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (metadata: any) => void;
}

const SourceManagerModal: React.FC<SourceManagerModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [activeCategory, setActiveCategory] = useState<'cloud' | 'file' | 'db'>('cloud');
  const [selectedSource, setSelectedSource] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [config, setConfig] = useState<ConnectionConfig>({
    host: '',
    database: '',
    username: '',
    password: '',
    url: '',
    method: 'GET'
  });

  if (!isOpen) return null;

  const sources = [
    { id: 'snowflake', name: 'Snowflake', icon: 'fa-snowflake', category: 'cloud', color: 'text-blue-400', isLive: true },
    { id: 'bigquery', name: 'BigQuery', icon: 'fa-database', category: 'cloud', color: 'text-orange-400', isLive: true },
    { id: 'postgres', name: 'PostgreSQL', icon: 'fa-server', category: 'db', color: 'text-indigo-400', isLive: true },
    { id: 'mysql', name: 'MySQL', icon: 'fa-database', category: 'db', color: 'text-blue-500', isLive: true },
    { id: 'googlesheets', name: 'Google Sheets', icon: 'fa-table', category: 'file', color: 'text-green-500', isLive: true },
    { id: 'api', name: 'REST API', icon: 'fa-network-wired', category: 'cloud', color: 'text-cyan-400', isLive: true },
    { id: 'googledrive', name: 'Google Drive', icon: 'fab fa-google-drive', category: 'file', color: 'text-emerald-500' },
    { id: 's3', name: 'Amazon S3', icon: 'fab fa-aws', category: 'cloud', color: 'text-orange-500', isLive: true },
  ];

  const filtered = sources.filter(s => s.category === activeCategory);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      let metadata;
      if (selectedSource.id === 'googlesheets') {
        metadata = await connectGoogleSheets(config.url || '');
      } else if (selectedSource.id === 'api') {
        metadata = await connectRestApi(config.url || '', config.method);
      } else {
        // SQL / Cloud DB Mock Handshake
        metadata = await finalizeSqlConnect(config, selectedSource.id as DataSourceType, ['transactions']);
      }
      onSuccess(metadata);
      onClose();
      setSelectedSource(null);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-5xl bg-[#0a0518] border border-white/10 rounded-[48px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        <div className="flex h-[650px]">
          {/* Sidebar Nav */}
          <div className="w-64 border-r border-white/5 p-10 flex flex-col gap-8 bg-black/20">
             <div className="flex items-center gap-3 mb-4">
                <i className="fas fa-plug text-cyan-500"></i>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white italic">Bridge Hub</span>
             </div>
             <div className="flex flex-col gap-2">
                {[
                  { id: 'cloud', label: 'Cloud Data', icon: 'fa-cloud' },
                  { id: 'db', label: 'SQL Engines', icon: 'fa-server' },
                  { id: 'file', label: 'File Storage', icon: 'fa-folder-open' }
                ].map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id as any); setSelectedSource(null); }}
                    className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat.id && !selectedSource ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400 hover:bg-white/5'}`}
                  >
                    <i className={`fas ${cat.icon} w-4`}></i>
                    {cat.label}
                  </button>
                ))}
             </div>
             <div className="mt-auto p-6 rounded-3xl bg-white/[0.02] border border-white/5">
                <p className="text-[9px] font-black uppercase text-slate-700 leading-relaxed italic">Live Sync Bridges require active Pro Kernel.</p>
             </div>
          </div>

          {/* Main Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
            <header className="p-10 border-b border-white/5 flex items-center justify-between shrink-0">
               <div>
                  <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-2">
                    {selectedSource ? `Configure ${selectedSource.name}` : 'Select Data Bridge'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">Link infrastructure for automated real-time extraction.</p>
               </div>
               <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center text-slate-500"><i className="fas fa-times"></i></button>
            </header>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar">
               {!selectedSource ? (
                 <div className="p-10 grid grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                    {filtered.map(source => (
                      <button 
                        key={source.id}
                        onClick={() => setSelectedSource(source)}
                        className="group p-8 rounded-[32px] bg-white/[0.02] border border-white/5 hover:border-indigo-500/40 hover:bg-white/[0.05] transition-all flex flex-col items-center text-center gap-6 relative"
                      >
                         {source.isLive && (
                           <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                             <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                             <span className="text-[7px] font-black uppercase tracking-widest">Live</span>
                           </div>
                         )}
                         <div className={`w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-3xl ${source.color} group-hover:scale-110 transition-transform`}>
                            <i className={`fas ${source.icon}`}></i>
                         </div>
                         <div>
                            <span className="text-sm font-bold text-white block mb-1">{source.name}</span>
                            <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Kernel v4.2 Compatible</span>
                         </div>
                      </button>
                    ))}
                 </div>
               ) : (
                 <div className="p-10 max-w-2xl mx-auto space-y-10 animate-in slide-in-from-right-8 duration-500">
                    <button onClick={() => setSelectedSource(null)} className="text-[10px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-2 hover:text-white transition-colors">
                       <i className="fas fa-arrow-left text-[8px]"></i> Back to selection
                    </button>

                    <div className="space-y-6">
                       {selectedSource.id === 'googlesheets' || selectedSource.id === 'api' ? (
                          <div className="space-y-4">
                             <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Endpoint URL</label>
                                <input 
                                   type="text" 
                                   placeholder={selectedSource.id === 'api' ? 'https://api.service.com/v1/data' : 'https://docs.google.com/spreadsheets/d/...'}
                                   className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-700 focus:border-indigo-500 outline-none transition-all"
                                   value={config.url}
                                   onChange={e => setConfig({...config, url: e.target.value})}
                                />
                             </div>
                             {selectedSource.id === 'api' && (
                                <div className="space-y-2">
                                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">HTTP Method</label>
                                   <select 
                                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-indigo-500 outline-none transition-all appearance-none"
                                      value={config.method}
                                      onChange={e => setConfig({...config, method: e.target.value})}
                                   >
                                      <option value="GET">GET</option>
                                      <option value="POST">POST</option>
                                   </select>
                                </div>
                             )}
                          </div>
                       ) : (
                          <div className="grid grid-cols-2 gap-6">
                             <div className="space-y-2 col-span-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Host / Instance</label>
                                <input 
                                   type="text" 
                                   placeholder="prod-db.aws.us-east-1"
                                   className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-700 focus:border-indigo-500 outline-none transition-all"
                                   value={config.host}
                                   onChange={e => setConfig({...config, host: e.target.value})}
                                />
                             </div>
                             <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Username</label>
                                <input 
                                   type="text" 
                                   placeholder="admin"
                                   className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-indigo-500 outline-none transition-all"
                                   value={config.username}
                                   onChange={e => setConfig({...config, username: e.target.value})}
                                />
                             </div>
                             <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Database</label>
                                <input 
                                   type="text" 
                                   placeholder="production_warehouse"
                                   className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-indigo-500 outline-none transition-all"
                                   value={config.database}
                                   onChange={e => setConfig({...config, database: e.target.value})}
                                />
                             </div>
                          </div>
                       )}

                       <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-4">
                          <i className="fas fa-shield-alt text-amber-500 mt-1"></i>
                          <p className="text-[11px] text-amber-200/60 leading-relaxed font-medium">
                             Julius uses a read-only tunnel for all live data bridges. Your write permissions remain isolated.
                          </p>
                       </div>

                       <button 
                          onClick={handleConnect}
                          disabled={isConnecting}
                          className="w-full py-6 bg-indigo-600 text-white rounded-[24px] font-black text-[12px] uppercase tracking-[0.3em] transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-4 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                          {isConnecting ? (
                            <>
                               <i className="fas fa-spinner fa-spin"></i>
                               Finalizing Bridge Handshake...
                            </>
                          ) : (
                            <>
                               Initialize Connection
                               <i className="fas fa-bolt text-[10px]"></i>
                            </>
                          )}
                       </button>
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SourceManagerModal;
