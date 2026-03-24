
import React from 'react';

interface FeaturesPageProps {
  onBack: () => void;
  onStart: () => void;
}

const FeaturesPage: React.FC<FeaturesPageProps> = ({ onBack, onStart }) => {
  const features = [
    {
      id: 'execution',
      title: 'Polyglot Multi-Kernel',
      subtitle: 'PYTHON • R • SQL',
      icon: 'fa-code-branch',
      color: 'from-indigo-500 to-purple-600',
      description: 'NovaInsight executes logic across three runtimes simultaneously. Every analysis generates Python for flexibility, R for statistical rigor, and SQL for direct data extraction.',
      details: [
        'Isolated Docker container environments',
        'Pre-installed libraries: Pandas, NumPy, Scikit-Learn, Tidyverse',
        'State persistence across chat turns',
        'Automatic error correction and code self-healing'
      ]
    },
    {
      id: 'rendering',
      title: 'High-Fidelity Rendering',
      subtitle: '300-600 DPI PRECISION',
      icon: 'fa-image',
      color: 'from-blue-500 to-cyan-500',
      description: 'Visualizations are rendered using production-grade libraries (Matplotlib, Seaborn, Plotly) at publication-quality resolution.',
      details: [
        'Native Matplotlib & Seaborn integration',
        'Variable DPI control (300 to 600 DPI)',
        'Vector-ready export capability',
        'Anti-aliased statistical plots'
      ]
    },
    {
      id: 'connectors',
      title: 'Enterprise Live Connectors',
      subtitle: 'REAL-TIME DATA BRIDGING',
      icon: 'fa-plug',
      color: 'from-emerald-500 to-cyan-600',
      description: 'Break free from static CSV files. Connect NovaInsight directly to your production infrastructure with read-only secure bridges.',
      details: [
        'PostgreSQL & MySQL native integration',
        'Google Sheets live-sync synchronization',
        'REST API JSON polling and flattening',
        'Live-stream monitoring for anomaly detection'
      ]
    },
    {
      id: 'interface',
      title: 'Hybrid Workspace Interface',
      subtitle: 'CHAT VS NOTEBOOK',
      icon: 'fa-book-open',
      color: 'from-orange-500 to-pink-600',
      description: 'Switch between a conversational assistant and a structured research document. Notebook mode provides a Jupyter-like flow perfect for technical stakeholders.',
      details: [
        'Cell-based execution and editing',
        'Rich Markdown documentation support',
        'Exportable .ipynb and high-fidelity PDF reports',
        'Interactive Recharts and Plotly visualizations'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 py-20 px-8 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-white mb-20 transition group font-bold text-xs uppercase tracking-widest"
        >
          <i className="fas fa-chevron-left group-hover:-translate-x-1 transition"></i>
          Return Home
        </button>

        <div className="mb-24">
          <h2 className="text-6xl md:text-7xl font-black mb-8 tracking-tighter">
            Platform <span className="text-indigo-500">Capabilities</span>.
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl leading-relaxed">
            NovaInsight is more than a chatbot. It's a complete data engineering and analysis pipeline encapsulated in an intuitive conversational shell.
          </p>
        </div>

        <div className="space-y-32">
          {features.map((feature, idx) => (
            <div key={feature.id} className={`flex flex-col ${idx % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-20`}>
              <div className="flex-1 w-full">
                <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-2xl mb-8 transform hover:rotate-6 transition-transform`}>
                  <i className={`fas ${feature.icon} text-3xl text-white`}></i>
                </div>
                <p className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 mb-4">{feature.subtitle}</p>
                <h3 className="text-4xl font-black mb-6 tracking-tight">{feature.title}</h3>
                <p className="text-slate-400 text-lg leading-relaxed mb-10">{feature.description}</p>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {feature.details.map((detail, dIdx) => (
                    <div key={dIdx} className="flex items-start gap-3 bg-slate-900/40 border border-slate-800 p-4 rounded-2xl">
                      <i className="fas fa-check text-indigo-500 mt-1 text-xs"></i>
                      <span className="text-sm font-medium text-slate-300">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex-1 w-full">
                <div className="relative group">
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-20 blur-[100px] group-hover:opacity-30 transition-opacity`}></div>
                  <div className="relative bg-slate-900 rounded-[48px] border border-white/5 p-4 shadow-2xl overflow-hidden aspect-[4/3]">
                    <div className="h-full w-full bg-slate-950 rounded-[32px] border border-white/5 p-8 flex flex-col">
                       <div className="flex gap-2 mb-6">
                         <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                         <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                         <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                       </div>
                       <div className="flex-1 font-mono text-xs text-slate-500 overflow-hidden">
                          {feature.id === 'execution' && (
                            <div className="space-y-4">
                              <p className="text-indigo-400"># Initializing Python Kernel...</p>
                              <p>import pandas as pd</p>
                              <p>import seaborn as sns</p>
                              <p>df = pd.read_sql("SELECT * FROM revenue")</p>
                              <p>print(df.describe())</p>
                              <p className="text-emerald-400"># Output capture: OK</p>
                            </div>
                          )}
                          {feature.id === 'rendering' && (
                            <div className="space-y-4">
                              <p className="text-blue-400"># Setting Engine DPI to 600...</p>
                              <p>plt.rcParams['figure.dpi'] = 600</p>
                              <p>sns.set_theme(style="whitegrid")</p>
                              <p>sns.boxplot(data=df, x="category", y="value")</p>
                              <p>plt.savefig("render_q1.png", dpi=600)</p>
                            </div>
                          )}
                          {feature.id === 'connectors' && (
                            <div className="space-y-4">
                              <p className="text-cyan-400"># DB Connectivity Status</p>
                              <div className="flex justify-between border-b border-white/5 pb-2">
                                 <span>Host: prod-db.aws.novainsight</span>
                                 <span className="text-green-500 font-bold">ONLINE</span>
                              </div>
                              <div className="flex justify-between border-b border-white/5 pb-2">
                                 <span>SSL Encryption</span>
                                 <span className="text-green-500 font-bold">ACTIVE</span>
                              </div>
                            </div>
                          )}
                          {feature.id === 'interface' && (
                            <div className="space-y-6">
                               <div className="p-4 bg-slate-800 rounded-xl">
                                  <h4 className="text-white font-bold mb-2 uppercase text-[10px]">Notebook Cell [1]</h4>
                                  <div className="h-1 w-full bg-indigo-500 mb-2"></div>
                                  <p>Executing correlation matrix...</p>
                               </div>
                            </div>
                          )}
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-40 text-center pb-20">
           <h3 className="text-4xl font-black mb-8 tracking-tighter">Ready to analyze your data?</h3>
           <button 
             onClick={onStart}
             className="px-12 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition shadow-2xl shadow-indigo-600/40"
           >
             Get Started Now
           </button>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
