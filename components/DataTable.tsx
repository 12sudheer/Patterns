
import React from 'react';

interface DataTableProps {
  data: any[];
  title?: string;
}

const DataTable: React.FC<DataTableProps> = ({ data, title }) => {
  if (!data || data.length === 0) return null;

  const columns = Object.keys(data[0]);

  return (
    <div className="w-full bg-slate-900/40 rounded-[32px] border border-white/5 shadow-2xl overflow-hidden mb-8 group animate-in slide-in-from-bottom-4 duration-700">
      <div className="px-8 py-5 border-b border-white/5 bg-black/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
            <i className="fas fa-table text-emerald-500 text-xs"></i>
          </div>
          <div>
            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] block">Data Worksheet</span>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{data.length} Rows • {columns.length} Dimensions</span>
          </div>
        </div>
        <button 
          onClick={() => {
            const blob = new Blob([data.map(r => Object.values(r).join(',')).join('\n')], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'nova_export.csv';
            a.click();
          }}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:text-white transition-all flex items-center gap-2"
        >
          <i className="fas fa-download"></i> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto custom-scrollbar max-h-[450px]">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-900/90 backdrop-blur-md">
              {columns.map((col) => (
                <th key={col} className="px-6 py-4 border-b border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">
                  {col.replace(/_/g, ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-indigo-600/5 transition-colors group/row">
                {columns.map((col) => {
                  const val = row[col];
                  const isNumeric = typeof val === 'number';
                  return (
                    <td key={col} className={`px-6 py-4 text-xs font-medium whitespace-nowrap ${isNumeric ? 'text-right font-mono text-emerald-400' : 'text-slate-300'}`}>
                      {isNumeric ? val.toLocaleString() : String(val ?? '-')}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {data.length > 50 && (
        <div className="p-4 bg-black/20 text-center border-t border-white/5">
           <p className="text-[9px] font-black uppercase text-slate-600 tracking-widest">Showing top 100 records in preview mode</p>
        </div>
      )}
    </div>
  );
};

export default DataTable;
