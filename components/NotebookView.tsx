
import React, { useState, useEffect } from 'react';
import { NotebookCell, DatasetMetadata, CodeLanguage } from '../types.ts';
import { executeInSandbox } from '../services/executionService.ts';
import Visualization from './Visualizations.tsx';

interface NotebookViewProps {
  isOpen: boolean;
  onClose: () => void;
  datasets: DatasetMetadata[];
  projectId: string;
  cells: NotebookCell[];
  onUpdateCells: (cells: NotebookCell[]) => void;
}

const NotebookView: React.FC<NotebookViewProps> = ({ isOpen, onClose, datasets, projectId, cells, onUpdateCells }) => {
  useEffect(() => {
    if (isOpen && cells.length === 0) {
      const id = Math.random().toString(36).substr(2, 9);
      onUpdateCells([{ 
        id, 
        code: datasets.length > 0 
          ? `import pandas as pd\ndf = pd.read_csv('${datasets[0].fileName}')\ndf.head()` 
          : `# Start analysis...`, 
        isExecuting: false, 
        language: 'python' 
      }]);
    }
  }, [isOpen]);

  const runCell = async (cellId: string) => {
    const cell = cells.find(c => c.id === cellId);
    if (!cell) return;

    onUpdateCells(cells.map(c => c.id === cellId ? { ...c, isExecuting: true } : c));
    
    try {
      const res = await executeInSandbox(cell.code, cell.language || 'python', datasets, projectId);
      onUpdateCells(cells.map(c => c.id === cellId ? {
        ...c,
        isExecuting: false,
        output: { stdout: res.stdout, charts: res.charts, error: res.error }
      } : c));
    } catch (e: any) {
      onUpdateCells(cells.map(c => c.id === cellId ? {
        ...c,
        isExecuting: false,
        output: { stdout: "", charts: [], error: e.message }
      } : c));
    }
  };

  const addCell = (lang: CodeLanguage = 'python') => {
    onUpdateCells([...cells, { 
      id: Math.random().toString(36).substr(2, 9), 
      code: "", 
      isExecuting: false, 
      language: lang 
    }]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-[#020617] flex flex-col animate-in fade-in duration-300">
      <div className="h-16 px-8 border-b border-white/5 bg-[#0f172a]/95 backdrop-blur-md flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <i className="fas fa-book-open text-white text-xs"></i>
          </div>
          <h2 className="text-sm font-black text-white uppercase tracking-widest italic">Research Notebook Core</h2>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all">
          <i className="fas fa-times text-slate-400"></i>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-12 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-12">
          {cells.map((cell) => (
            <div key={cell.id} className="space-y-4">
              <div className="flex gap-4">
                <div className="w-12 pt-4 flex flex-col items-center gap-4">
                   <button 
                    onClick={() => runCell(cell.id)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${cell.isExecuting ? 'bg-indigo-600 animate-pulse' : 'bg-white/5 hover:bg-indigo-600 text-slate-400 hover:text-white'}`}
                   >
                     <i className={`fas ${cell.isExecuting ? 'fa-spinner fa-spin' : 'fa-play'} text-xs`}></i>
                   </button>
                   <select 
                     className="bg-transparent text-[8px] font-black uppercase text-slate-600 border-none focus:ring-0 cursor-pointer"
                     value={cell.language || 'python'}
                     onChange={(e) => onUpdateCells(cells.map(c => c.id === cell.id ? {...c, language: e.target.value as CodeLanguage} : c))}
                   >
                     <option value="python">PY</option>
                     <option value="r">R</option>
                     <option value="sql">SQL</option>
                   </select>
                </div>
                <div className="flex-1 bg-slate-900/40 rounded-3xl border border-white/10 overflow-hidden shadow-xl focus-within:border-indigo-500/50">
                  <textarea
                    value={cell.code}
                    onChange={(e) => onUpdateCells(cells.map(c => c.id === cell.id ? { ...c, code: e.target.value } : c))}
                    className="w-full bg-transparent p-6 font-mono text-sm text-indigo-300 placeholder:text-slate-700 border-none resize-none min-h-[80px]"
                    placeholder="Enter analytical logic..."
                  />
                </div>
              </div>
              {cell.output && (
                <div className="ml-16 space-y-4">
                  {cell.output.error && <div className="p-4 bg-red-950/20 border border-red-500/20 text-red-400 text-xs font-mono">{cell.output.error}</div>}
                  {cell.output.stdout && <pre className="p-4 bg-black/40 text-emerald-400 text-xs font-mono whitespace-pre-wrap">{cell.output.stdout}</pre>}
                  {cell.output.charts.map((c, i) => <Visualization key={i} data={c.data} layout={c.layout} />)}
                </div>
              )}
            </div>
          ))}
          
          <div className="flex justify-center gap-4 pt-8">
            <button onClick={() => addCell('python')} className="px-6 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase text-slate-500 hover:text-white hover:bg-white/5">+ Python</button>
            <button onClick={() => addCell('r')} className="px-6 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase text-slate-500 hover:text-white hover:bg-white/5">+ R</button>
            <button onClick={() => addCell('sql')} className="px-6 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase text-slate-500 hover:text-white hover:bg-white/5">+ SQL</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotebookView;
