
import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';

interface VisualizationProps {
  type?: string;
  data?: any[];
  layout?: any;
  isLoading?: boolean;
}

const Visualization: React.FC<VisualizationProps> = ({ type, data, layout, isLoading }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'interactive' | 'static' | 'data'>('interactive');

  useEffect(() => {
    if (!chartRef.current || !data || !Array.isArray(data) || data.length === 0 || view !== 'interactive' || isLoading) return;

    const is3D = data.some(d => d && (d.type === 'scatter3d' || d.type === 'surface' || d.type === 'mesh3d'));
    const isGeo = data.some(d => d && (d.type === 'choropleth' || d.type === 'scattergeo' || d.type === 'scattermapbox'));

    const defaultLayout = {
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { 
        family: 'Inter, system-ui, sans-serif',
        color: '#94a3b8',
        size: 13
      },
      margin: (is3D || isGeo) ? { t: 80, r: 0, l: 0, b: 0 } : { t: 100, r: 60, l: 100, b: 120 },
      hovermode: 'closest',
      dragmode: isGeo ? 'pan' : (is3D ? 'orbit' : 'zoom'),
      autosize: true,
      xaxis: {
        gridcolor: 'rgba(255,255,255,0.03)',
        zerolinecolor: 'rgba(255,255,255,0.08)',
        tickfont: { color: '#475569', size: 12 },
        title: { text: layout?.xaxis?.title || '', font: { size: 13, color: '#64748b' } },
        automargin: true,
        visible: !isGeo && !is3D,
      },
      yaxis: {
        gridcolor: 'rgba(255,255,255,0.03)',
        zerolinecolor: 'rgba(255,255,255,0.08)',
        tickfont: { color: '#475569', size: 12 },
        title: { text: layout?.yaxis?.title || '', font: { size: 13, color: '#64748b' } },
        automargin: true,
        visible: !isGeo && !is3D,
      },
      geo: {
        bgcolor: 'transparent',
        showframe: false,
        showcoastlines: true,
        coastlinecolor: 'rgba(255,255,255,0.1)',
        landcolor: 'rgba(255,255,255,0.02)',
        projection: { type: 'equirectangular' }
      },
      scene: {
        xaxis: { gridcolor: 'rgba(255,255,255,0.1)', backgroundcolor: 'transparent' },
        yaxis: { gridcolor: 'rgba(255,255,255,0.1)', backgroundcolor: 'transparent' },
        zaxis: { gridcolor: 'rgba(255,255,255,0.1)', backgroundcolor: 'transparent' },
      },
      showlegend: true,
      legend: { 
        font: { size: 12, color: '#94a3b8' }, 
        orientation: 'h', 
        y: -0.3, 
        x: 0.5, 
        xanchor: 'center',
        bgcolor: 'rgba(0,0,0,0)'
      },
      title: {
        text: layout?.title || 'Analytical Observation',
        font: { size: 22, color: '#ffffff', weight: '900' },
        x: 0.05,
        y: 0.95
      },
      ...layout
    };

    const config = {
      responsive: true,
      displayModeBar: true,
      displaylogo: false,
      scrollZoom: true,
      modeBarButtonsToRemove: ['lasso2d', 'select2d'],
    };

    try {
      Plotly.newPlot(chartRef.current, data, defaultLayout, config);
    } catch (e) {
      console.error("Plotly engine crash:", e);
    }

    const handleResize = () => { if (chartRef.current) Plotly.Plots.resize(chartRef.current); };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) { try { Plotly.purge(chartRef.current); } catch (e) {} }
    };
  }, [data, layout, view, isLoading]);

  if (isLoading || !data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full bg-white/[0.02] rounded-[64px] border border-white/5 p-12 mb-12 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
        <div className="flex flex-col items-center justify-center text-center py-20 gap-8">
           <div className="w-20 h-20 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
              <i className="fas fa-brain text-indigo-500 text-3xl"></i>
           </div>
           <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.6em] text-white mb-2">Neural Scan in Progress</h4>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest italic">SYNTHESIZING DIMENSIONAL DATA LAYERS...</p>
           </div>
           <div className="flex gap-2">
              <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce"></div>
              <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce [animation-delay:0.4s]"></div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white/[0.02] rounded-[64px] border border-white/5 shadow-2xl overflow-hidden mb-12 group transition-all duration-700 hover:border-cyan-500/20 animate-in fade-in zoom-in-95 duration-500">
      <div className="px-12 py-8 border-b border-white/5 flex items-center justify-between bg-black/20 backdrop-blur-xl">
        <div className="flex items-center gap-5">
           <div className="w-3 h-3 rounded-full bg-cyan-500 shadow-[0_0_15px_#06b6d4]"></div>
           <div>
              <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] block mb-1">Visual Evidence Core</span>
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter italic">DETERMINISTIC KERNEL OUTPUT</span>
           </div>
        </div>
        <div className="flex bg-slate-950/80 rounded-2xl p-1.5 border border-white/5">
          {['interactive', 'static', 'data'].map((v) => (
            <button key={v} onClick={() => setView(v as any)} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${view === v ? 'bg-cyan-600 text-white shadow-xl' : 'text-slate-600 hover:text-slate-300'}`}>
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[600px] relative bg-black/10">
        {view === 'interactive' && <div ref={chartRef} className="w-full h-full" />}
        {view === 'static' && (
          <div className="w-full h-full flex flex-col items-center justify-center p-16 text-center">
            <i className="fas fa-camera text-cyan-500 text-5xl mb-8 opacity-20"></i>
            <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-4 italic">Publication-Grade Render</h4>
            <button className="px-10 py-4 bg-cyan-600 text-white font-black text-[11px] uppercase tracking-[0.4em] rounded-[24px] hover:bg-cyan-500 transition-all shadow-2xl">Download Frame</button>
          </div>
        )}
        {view === 'data' && (
          <div className="w-full h-full p-12 overflow-auto custom-scrollbar font-mono text-[12px] text-slate-500 bg-black/30">
             <div className="mb-6 flex items-center justify-between border-b border-white/5 pb-6">
                <span className="text-cyan-400 font-black uppercase tracking-[0.4em]">Raw Frame Buffer</span>
                <button className="text-[10px] text-slate-700 hover:text-white uppercase font-black" onClick={() => navigator.clipboard.writeText(JSON.stringify(data))}>Copy Buffer</button>
             </div>
             <pre className="whitespace-pre-wrap leading-relaxed opacity-50">{JSON.stringify(data, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Visualization;
