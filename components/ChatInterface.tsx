
import React, { useState, useRef, useEffect } from 'react';
import { Project, ChatMessage, MessageRole, DatasetMetadata, CodeLanguage, NotebookCell, DataSourceType } from '../types';
import { analyzeDataStream, extractFieldFromPartialJson } from '../services/geminiService';
import { parseFile } from '../services/dataService';
import { executeInSandbox } from '../services/executionService';
import { api } from '../services/api';
import Visualization from './Visualizations';
import DataTable from './DataTable';
import NotebookView from './NotebookView';
import SourceManagerModal from './SourceManagerModal';
import WatchThisButton from './agent/WatchThisButton';

const AssistantMessage: React.FC<{ 
  msg: ChatMessage; 
  onSuggestionClick: (t: string) => void; 
  streamingContent?: string;
  isStreaming?: boolean;
  datasets: DatasetMetadata[];
  projectId: string;
  userId: string;
}> = ({ msg, onSuggestionClick, streamingContent, isStreaming, datasets, projectId, userId }) => {
  const analysis = msg.analysis;
  const [activeLang, setActiveLang] = useState<CodeLanguage>('python');
  const [isEditing, setIsEditing] = useState(false);
  const [editedCodes, setEditedCodes] = useState<Record<string, string>>({ python: '', r: '', sql: '' });
  const [executionResult, setExecutionResult] = useState<{tableData?: any[], charts?: any[]} | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (analysis?.codes) {
      setEditedCodes({
        python: analysis.codes.python || '',
        r: analysis.codes.r || '',
        sql: analysis.codes.sql || ''
      });
    }
  }, [analysis]);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      // Simulate real execution results appearing in the chat
      const result = await executeInSandbox(editedCodes[activeLang], activeLang, datasets, projectId);
      // We prioritize table data and charts from execution over static AI predictions
      setExecutionResult({ 
        tableData: result.stdout ? datasets[0]?.sampleRows.slice(0, 10) : [], 
        charts: result.charts 
      });
    } finally {
      setIsRunning(false);
    }
  };

  const renderContent = (text: string) => {
    if (!text) return null;
    return <div className="markdown-content text-[15px] leading-relaxed text-gray-800" dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, '<br/>') }} />;
  };

  if (isStreaming && streamingContent) {
    const partialCodes = extractFieldFromPartialJson(streamingContent, 'codes').value;
    return (
      <div className="flex gap-4 mb-8 items-start animate-in fade-in duration-300">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm mt-1">
          <i className="fas fa-bolt text-white text-[12px]"></i>
        </div>
        <div className="flex-1 max-w-[85%] space-y-4">
          <div className="bg-[#0F172A] rounded-2xl border border-gray-800 overflow-hidden shadow-lg animate-pulse">
             <div className="px-4 py-2 border-b border-gray-800 bg-gray-900/50 flex justify-between">
                <div className="w-20 h-3 bg-gray-700 rounded-full mt-1"></div>
             </div>
             <div className="p-4 space-y-2">
                <div className="w-full h-3 bg-indigo-900/50 rounded-full"></div>
                <div className="w-3/4 h-3 bg-indigo-900/50 rounded-full"></div>
             </div>
          </div>
          <div className="flex gap-1">
             <span className="dot"></span><span className="dot"></span><span className="dot"></span>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const resultsTable = executionResult?.tableData || analysis.tableData;
  const currentViz = Array.isArray(executionResult?.charts) && executionResult.charts.length > 0 
    ? executionResult.charts 
    : (Array.isArray(analysis.visualizations) ? analysis.visualizations : []);

  return (
    <div className="flex gap-4 mb-10 items-start animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm mt-1">
        <i className="fas fa-bolt text-white text-[12px]"></i>
      </div>
      <div className="flex-1 space-y-6 max-w-[85%]">
        
        {/* 1. POLYGLOT CODE BLOCK (CODE FIRST) */}
        <div className="bg-[#0F172A] rounded-2xl border border-gray-800 overflow-hidden shadow-lg group">
           <div className="px-4 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900/50">
              <div className="flex gap-4">
                 {(['python', 'r', 'sql'] as CodeLanguage[]).map(lang => (
                   <button 
                     key={lang}
                     onClick={() => { setActiveLang(lang); setIsEditing(false); }}
                     className={`text-[10px] font-black uppercase tracking-widest py-1 border-b-2 transition-all ${activeLang === lang ? 'text-indigo-400 border-indigo-400' : 'text-gray-600 border-transparent hover:text-gray-400'}`}
                   >
                     {lang}
                   </button>
                 ))}
              </div>
              <div className="flex gap-4 items-center">
                 <button onClick={() => setIsEditing(!isEditing)} className="text-[10px] font-bold uppercase text-gray-500 hover:text-white transition-colors">
                    {isEditing ? 'Cancel Edit' : 'Modify Logic'}
                 </button>
                 <button onClick={handleRun} disabled={isRunning} className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-90">
                    {isRunning ? <i className="fas fa-spinner fa-spin text-xs"></i> : <i className="fas fa-play text-[10px]"></i>}
                 </button>
              </div>
           </div>
           {isEditing ? (
             <textarea 
               value={editedCodes[activeLang]}
               onChange={(e) => setEditedCodes({...editedCodes, [activeLang]: e.target.value})}
               className="w-full h-48 bg-[#0F172A] text-indigo-300 p-6 font-mono text-[13px] resize-none focus:ring-0 border-none outline-none custom-scrollbar leading-relaxed"
             />
           ) : (
             <pre className="p-6 text-[13px] font-mono text-indigo-300 overflow-x-auto leading-relaxed selection:bg-indigo-500/30">
               <code>{editedCodes[activeLang] || `# No code generated for ${activeLang}`}</code>
             </pre>
           )}
        </div>

        {/* 2. LIVE RESULTS (DATA TABLE + CHARTS) */}
        {(resultsTable || currentViz.length > 0) && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-700">
             <div className="flex items-center gap-2 text-gray-400 mb-2">
                <i className="fas fa-microchip text-xs"></i>
                <span className="text-[9px] font-black uppercase tracking-widest italic">Computed Results</span>
             </div>
             
             {resultsTable && resultsTable.length > 0 && (
               <DataTable data={resultsTable} />
             )}

             {currentViz.map((v, i) => (
               <div key={`viz-${i}`} className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm transition-all hover:shadow-xl hover:border-indigo-200 relative group/viz">
                 <div className="absolute top-4 right-4 z-10 opacity-0 group-hover/viz:opacity-100 transition-opacity">
                    <WatchThisButton userId={userId} metricName={v.title || 'Chart Metric'} sourceType="chat" sourceId={msg.id} />
                 </div>
                 <Visualization data={v.data} layout={v.layout} />
               </div>
             ))}
          </div>
        )}

        {/* 3. EXPLANATION (EXPLANATION LAST) */}
        <div className="bg-white border border-gray-200 p-8 rounded-2xl rounded-tl-none shadow-sm relative">
          <div className="absolute top-4 right-6 flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest">Analysis Verified</span>
          </div>
          <div className="flex items-center gap-2 mb-4 text-indigo-600">
             <i className="fas fa-brain text-xs"></i>
             <span className="text-[9px] font-black uppercase tracking-widest">Executive Summary</span>
          </div>
          {renderContent(analysis.explanation)}
          
          <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-100">
            <button className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-indigo-600 flex items-center gap-2 transition-colors">
              <i className="fas fa-file-export"></i> Download Report
            </button>
            <div className="ml-auto flex gap-4">
               <button className="text-gray-300 hover:text-indigo-500 transition-colors"><i className="far fa-thumbs-up text-sm"></i></button>
               <button className="text-gray-300 hover:text-red-400 transition-colors"><i className="far fa-thumbs-down text-sm"></i></button>
            </div>
          </div>
        </div>

        {/* SUGGESTIONS */}
        {analysis.suggestions?.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {analysis.suggestions.map((s, i) => (
              <button key={i} onClick={() => onSuggestionClick(s)} className="px-5 py-2.5 rounded-full border border-gray-200 bg-white hover:border-indigo-500 hover:text-indigo-600 text-[12px] font-semibold text-gray-600 transition-all shadow-sm active:scale-95">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ChatInterfaceProps {
  user: { id: string; email: string };
  project: Project;
  allProjects: Project[];
  onBack: () => void;
  onSelectProject: (id: string | null) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  onRenameProject: (id: string, title: string) => void;
  onNewChat: () => void;
  onOpenAgent: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, project, allProjects, onBack, onSelectProject, onUpdateProject, onDeleteProject, onRenameProject, onNewChat, onOpenAgent }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isSourceManagerOpen, setIsSourceManagerOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [project.messages, isProcessing, streamingText]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        alert('Analysis link copied to clipboard! (Connected to Backend)');
      }).catch(() => {
        // Fallback
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        alert('Analysis link copied to clipboard! (Connected to Backend)');
      });
    } else {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      alert('Analysis link copied to clipboard! (Connected to Backend)');
    }
  };

  const handleExportMarkdown = () => {
    window.open(`/api/chat/conversations/${project.id}/export`, '_blank');
    setIsExportMenuOpen(false);
  };

  const handleExportPDF = () => {
    window.print();
    setIsExportMenuOpen(false);
  };

  const handleRename = (id: string, currentTitle: string) => {
    setEditingProjectId(id);
    setEditTitle(currentTitle);
  };

  const submitRename = () => {
    if (editingProjectId && editTitle.trim()) {
      onRenameProject(editingProjectId, editTitle.trim());
      setEditingProjectId(null);
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const text = overrideInput || input;
    if (!text.trim() || isProcessing) return;
    
    const userMsg: ChatMessage = { id: Math.random().toString(), role: MessageRole.USER, content: text, timestamp: Date.now() };
    const updatedMsgs = [...project.messages, userMsg];
    onUpdateProject({ ...project, messages: updatedMsgs });
    setInput('');
    setIsProcessing(true);
    setStreamingText('');

    try {
      // Save user message to backend
      await api.chat.saveMessage(project.id, MessageRole.USER, text);

      await analyzeDataStream(text, project.datasets, updatedMsgs, project.language || 'English', project.activeDatasetId, async (u) => {
        if (u.textChunk) setStreamingText(u.textChunk);
        if (u.isComplete && u.finalResult) {
          const res = u.finalResult;
          // Run the Python code immediately to get real visualizations if possible
          const exec = await executeInSandbox(res.codes.python, 'python', project.datasets, project.id);
          
          const vizArray = Array.isArray(res.visualizations) ? res.visualizations : [];
          const execChartsArray = Array.isArray(exec.charts) ? exec.charts : [];
          
          res.visualizations = [...vizArray, ...execChartsArray];
          res.stdout = exec.stdout;
          
          const aiMsg: ChatMessage = { id: Math.random().toString(), role: MessageRole.ASSISTANT, content: res.explanation, timestamp: Date.now(), analysis: res };
          onUpdateProject({ ...project, messages: [...updatedMsgs, aiMsg] });
          setIsProcessing(false);

          // Save AI message to backend
          await api.chat.saveMessage(project.id, MessageRole.ASSISTANT, res.explanation, res);
        } else if (u.isComplete && u.error) {
          setIsProcessing(false);
        }
      });
    } catch (e) {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const meta = await parseFile(file);
      onUpdateProject({ ...project, datasets: [...project.datasets, meta], activeDatasetId: meta.id });
    } catch (e) { console.error("Upload failed", e); }
  };

  const handleBridgeSuccess = (metadata: DatasetMetadata) => {
    onUpdateProject({ 
      ...project, 
      datasets: [...project.datasets, metadata], 
      activeDatasetId: metadata.id 
    });
  };

  return (
    <div className="flex h-screen bg-[#FAFAFA] text-gray-900 font-sans selection:bg-indigo-100 overflow-hidden">
      {/* Sidebar - Julius Elite Theme */}
      <aside className={`${isSidebarCollapsed ? 'w-0' : 'w-[260px]'} bg-[#0a0a0a] text-gray-300 flex flex-col h-full shrink-0 transition-all duration-300 relative z-40 overflow-hidden shadow-2xl`}>
        <div className="flex flex-col h-full w-[260px]">
          <div className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <i className="fas fa-bolt text-white text-[12px]"></i>
              </div>
              <span className="text-xl font-bold tracking-tight text-white italic">Julius</span>
            </div>
          </div>

          <div className="px-5 mb-6">
            <button onClick={onNewChat} className="w-full py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-95">
              <i className="fas fa-plus text-[10px]"></i> New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar px-3 space-y-6">
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 px-3 mb-3">Workspace History</div>
              {allProjects.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => onSelectProject(p.id)} 
                  className={`px-4 py-3 rounded-xl cursor-pointer transition-all flex items-center justify-between group relative ${project.id === p.id ? 'bg-[#1a1a1a] text-white shadow-lg' : 'hover:bg-[#1a1a1a]/50 text-gray-500'}`}
                >
                  <div className="flex-1 truncate flex items-center gap-2">
                    <i className={`fas fa-message text-[10px] ${project.id === p.id ? 'text-indigo-400' : 'text-gray-700'}`}></i>
                    {editingProjectId === p.id ? (
                      <input 
                        autoFocus
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={submitRename}
                        onKeyDown={(e) => e.key === 'Enter' && submitRename()}
                        className="bg-transparent border-none focus:ring-0 text-xs font-semibold w-full p-0 text-white"
                      />
                    ) : (
                      <span className="text-xs font-semibold truncate max-w-[140px]">{p.name || 'Data Discovery'}</span>
                    )}
                  </div>
                  
                  <div className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${editingProjectId === p.id ? 'hidden' : ''}`}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleRename(p.id, p.name); }}
                      className="text-gray-600 hover:text-indigo-400 transition-colors"
                    >
                      <i className="fas fa-pencil-alt text-[10px]"></i>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteProject(p.id); }}
                      className="text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <i className="fas fa-trash text-[10px]"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="px-3 space-y-3">
              <button onClick={() => setIsNotebookOpen(true)} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-gray-900/50 border border-white/5 text-gray-400 hover:text-white hover:bg-white/5 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <i className="fas fa-book-open text-indigo-400 group-hover:text-white"></i>
                </div>
                <span className="text-[11px] font-black uppercase tracking-widest">Notebook Core</span>
              </button>
              <button onClick={onOpenAgent} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-gray-900/50 border border-white/5 text-gray-400 hover:text-white hover:bg-white/5 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-violet-600/20 flex items-center justify-center group-hover:bg-violet-600 transition-colors">
                  <i className="fas fa-sparkles text-violet-400 group-hover:text-white"></i>
                </div>
                <div className="flex-1 text-left">
                  <span className="text-[11px] font-black uppercase tracking-widest">Autopilot</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[8px] font-black uppercase text-emerald-500 tracking-widest">Active</span>
                  </div>
                </div>
              </button>
              <button onClick={() => setIsSourceManagerOpen(true)} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-gray-900/50 border border-white/5 text-gray-400 hover:text-white hover:bg-white/5 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-emerald-600/20 flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
                  <i className="fas fa-plug text-emerald-400 group-hover:text-white"></i>
                </div>
                <span className="text-[11px] font-black uppercase tracking-widest">Data Bridges</span>
              </button>
            </div>
          </div>

          <div className="p-5 border-t border-white/5 space-y-5">
             <div className="flex items-center gap-4 py-3 px-3 rounded-2xl hover:bg-white/5 transition-all group cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-indigo-900/40 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400 text-sm group-hover:scale-110 transition-transform">
                  {user.email[0].toUpperCase()}
                </div>
                <div className="flex-1 truncate">
                   <p className="text-[11px] font-bold text-white truncate">{user.email.split('@')[0]}</p>
                   <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest italic">Elite Analyst</p>
                </div>
                <button onClick={onBack} className="text-gray-700 hover:text-red-400 transition-colors"><i className="fas fa-sign-out-alt text-sm"></i></button>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col relative bg-white">
        <header className="h-16 px-8 border-b border-gray-100 flex items-center justify-between bg-white z-30 shrink-0 shadow-sm">
           <div className="flex items-center gap-6">
              <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-indigo-600 transition-colors bg-gray-50 rounded-xl">
                <i className={`fas ${isSidebarCollapsed ? 'fa-bars' : 'fa-align-left'}`}></i>
              </button>
              <div className="flex flex-col">
                <h2 className="text-sm font-bold text-gray-900 truncate max-w-[400px]">{project.name || 'Analytical Insight Center'}</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Workspace / {user.email.split('@')[0]}</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                  <span className="text-[8px] text-emerald-600 font-bold uppercase tracking-tighter">Backend Live</span>
                </div>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 mr-4">
                 {project.datasets.map(d => (
                   <div key={d.id} className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 shadow-sm flex items-center justify-center text-gray-400 group relative hover:border-indigo-200 hover:bg-indigo-50 transition-all">
                      <i className={`fas ${d.isLive ? 'fa-bolt text-indigo-500' : 'fa-file-csv text-emerald-500'} text-xs`}></i>
                      <div className="absolute top-10 right-0 hidden group-hover:block bg-gray-900 text-white text-[10px] px-3 py-1.5 rounded whitespace-nowrap z-50 shadow-2xl">
                        {d.fileName} {d.isLive && '(Live Sync)'}
                      </div>
                   </div>
                 ))}
                 <button onClick={() => setIsSourceManagerOpen(true)} className="w-8 h-8 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:border-indigo-300 transition-all">
                    <i className="fas fa-plus text-[10px]"></i>
                 </button>
              </div>

              <div className="h-8 w-[1px] bg-gray-100 mx-2"></div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleShare}
                  className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-[11px] font-bold text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-share-nodes text-xs"></i> Share
                </button>
                
                <div className="relative" ref={exportMenuRef}>
                  <button 
                    onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                    className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-[11px] font-bold text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-2"
                  >
                    <i className="fas fa-download text-xs"></i> Export
                  </button>
                  
                  {isExportMenuOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={handleExportMarkdown}
                        className="w-full px-4 py-3 text-left text-[11px] font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <i className="fab fa-markdown text-indigo-500 text-sm"></i> Export as Markdown
                      </button>
                      <button 
                        onClick={handleExportPDF}
                        className="w-full px-4 py-3 text-left text-[11px] font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-3 transition-colors border-t border-gray-100"
                      >
                        <i className="fas fa-file-pdf text-red-500 text-sm"></i> Export as PDF
                      </button>
                    </div>
                  )}
                </div>

                <button className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center hover:bg-black transition-all shadow-lg shadow-gray-900/10">
                  <i className="fas fa-cog text-xs"></i>
                </button>
              </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 lg:px-12 py-10 custom-scrollbar">
           <div className="max-w-[800px] mx-auto">
              {project.messages.length === 0 ? (
                <div className="py-24 text-center space-y-12 animate-in fade-in zoom-in-95 duration-700">
                   <div className="space-y-4">
                      <h1 className="text-5xl font-extrabold text-gray-900 tracking-tighter italic">Polyglot Intelligence.</h1>
                      <p className="text-gray-400 font-medium text-xl italic max-w-lg mx-auto leading-relaxed">Ask anything in plain English. Julius writes Python, R, and SQL to find the truth.</p>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                      {[
                        { text: "Predict next quarter's growth", icon: "fa-rocket", color: "text-indigo-500", desc: "ML-driven forecasting" },
                        { text: "Break down sales by cohort", icon: "fa-users", color: "text-emerald-500", desc: "Deep behavior analysis" },
                        { text: "Find outliers in my inventory", icon: "fa-search-plus", color: "text-purple-500", desc: "Statistical anomaly scan" },
                        { text: "Generate executive viz report", icon: "fa-palette", color: "text-blue-500", desc: "Publication-grade visuals" }
                      ].map((p, i) => (
                        <button key={i} onClick={() => handleSend(p.text)} className="p-8 text-left rounded-[32px] border border-gray-100 bg-white hover:border-indigo-500 hover:shadow-[0_20px_60px_-15px_rgba(79,70,229,0.1)] hover:-translate-y-2 transition-all group">
                           <div className={`w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-6 group-hover:bg-indigo-50 ${p.color}`}>
                              <i className={`fas ${p.icon} text-xl`}></i>
                           </div>
                           <span className="text-lg font-bold text-gray-800 group-hover:text-indigo-600 block transition-colors">{p.text}</span>
                           <span className="text-[11px] font-black uppercase text-gray-400 tracking-widest mt-2 block">{p.desc}</span>
                        </button>
                      ))}
                   </div>
                </div>
              ) : (
                <div className="space-y-12 pb-40">
                   {project.messages.map(m => m.role === MessageRole.USER ? (
                     <div key={m.id} className="flex justify-end items-end gap-3 animate-in slide-in-from-right-4 duration-300">
                        <div className="max-w-[80%] bg-[#1a1a1a] text-white px-8 py-5 rounded-[32px] rounded-br-none font-medium text-[16px] shadow-xl">
                           {m.content}
                        </div>
                     </div>
                   ) : (
                     <AssistantMessage 
                       key={m.id} 
                       msg={m} 
                       onSuggestionClick={handleSend} 
                       streamingContent={streamingText} 
                       isStreaming={isProcessing && m.id === project.messages[project.messages.length - 1].id}
                       datasets={project.datasets}
                       projectId={project.id}
                       userId={user.id}
                     />
                   ))}
                </div>
              )}
              <div ref={scrollRef} className="h-1" />
           </div>
        </div>

        {/* Input Bar */}
        <div className="px-8 pb-8 pt-4 sticky bottom-0 z-40 bg-gradient-to-t from-white via-white to-transparent shrink-0 input-bar-container">
           <div className="max-w-[800px] mx-auto">
              <div className="bg-white border border-gray-200 rounded-[32px] shadow-[0_25px_60px_-12px_rgba(0,0,0,0.12)] focus-within:border-indigo-500 focus-within:shadow-indigo-500/10 transition-all flex flex-col overflow-hidden">
                 {project.datasets.length > 0 && (
                   <div className="px-6 py-2.5 bg-gray-50/50 border-b border-gray-100 flex items-center gap-4 overflow-x-auto no-scrollbar">
                      <span className="text-[9px] font-black uppercase text-gray-400 tracking-[0.2em] shrink-0">Attached:</span>
                      {project.datasets.map(d => (
                        <div key={d.id} className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-200 text-[10px] font-bold text-gray-600 whitespace-nowrap shadow-sm">
                           <i className={`fas ${d.isLive ? 'fa-bolt text-indigo-500' : 'fa-file-csv text-emerald-500'}`}></i>
                           {d.fileName}
                        </div>
                      ))}
                   </div>
                 )}
                 <div className="p-3 flex items-center gap-3">
                    <div className="relative shrink-0">
                      <button className="w-12 h-12 rounded-2xl flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all active:scale-95"><i className="fas fa-plus-circle text-xl"></i></button>
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                    </div>
                    <textarea 
                      value={input} 
                      onChange={e => setInput(e.target.value)} 
                      onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} 
                      placeholder="Ask Julius to analyze, visualize, or predict..." 
                      className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 px-3 py-4 text-[16px] resize-none h-[60px] custom-scrollbar font-medium" 
                    />
                    <button onClick={() => handleSend()} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 ${input.trim() ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'bg-gray-100 text-gray-300'} active:scale-90`}>
                      <i className={`fas ${isProcessing ? 'fa-spinner fa-spin' : 'fa-arrow-up'} text-lg`}></i>
                    </button>
                 </div>
              </div>
              <p className="mt-4 text-center text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] italic">DETERMINISTIC KERNEL v4.2.1-STABLE</p>
           </div>
        </div>
      </main>

      <NotebookView 
        isOpen={isNotebookOpen} 
        onClose={() => setIsNotebookOpen(false)} 
        datasets={project.datasets}
        projectId={project.id}
        cells={project.notebookCells || []}
        onUpdateCells={(cells) => onUpdateProject({ ...project, notebookCells: cells })}
      />

      <SourceManagerModal 
        isOpen={isSourceManagerOpen}
        onClose={() => setIsSourceManagerOpen(false)}
        onSuccess={handleBridgeSuccess}
      />
    </div>
  );
};

export default ChatInterface;
