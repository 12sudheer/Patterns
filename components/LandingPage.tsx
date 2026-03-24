
import React, { useEffect, useState } from 'react';

interface LandingPageProps {
  onStart: () => void;
  onLogin: (email: string) => void;
  onPricing: () => void;
  onFeatures: () => void;
}

const FloatingArtifact = ({ delay = 0, type = "heatmap" }) => (
  <div 
    className={`absolute hidden lg:flex flex-col gap-2 p-3 glass-card rounded-2xl w-40 h-28 animate-pulse`} 
    style={{ animationDuration: '8s', animationDelay: `${delay}s`, top: `${15 + delay * 12}%`, left: delay % 2 === 0 ? '4%' : '88%', transform: `rotate(${delay * 5}deg)` }}
  >
    <div className="flex justify-between items-center">
        <div className="w-2 h-2 rounded-full bg-cyan-500/50"></div>
        <div className="w-12 h-1 bg-white/10 rounded-full"></div>
    </div>
    {type === 'heatmap' ? (
        <div className="grid grid-cols-4 grid-rows-3 gap-1 h-full">
            {[...Array(12)].map((_, i) => (
                <div key={i} className="rounded-sm bg-cyan-500" style={{ opacity: Math.random() * 0.8 + 0.1 }}></div>
            ))}
        </div>
    ) : (
        <div className="flex gap-1 items-end h-full pt-2">
            {[30, 80, 40, 90, 50, 70].map((h, i) => (
                <div key={i} className="flex-1 rounded-sm bg-violet-500/40" style={{ height: `${h}%` }}></div>
            ))}
        </div>
    )}
  </div>
);

export default function LandingPage({ onStart, onLogin, onPricing, onFeatures }: LandingPageProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main className="min-h-screen bg-transparent selection:bg-cyan-500/40">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-700 ${scrolled ? 'py-4 bg-[#050110]/90 backdrop-blur-3xl border-b border-white/5' : 'py-10 bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-10 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-all duration-500">
              <i className="fas fa-microchip text-white text-[10px]"></i>
            </div>
            <span className="text-2xl font-black tracking-tighter text-white uppercase italic">Askless</span>
          </div>
          <div className="hidden md:flex items-center gap-14">
            <button onClick={onFeatures} className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-500 hover:text-cyan-400 transition-all">Kernel</button>
            <button onClick={onPricing} className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-500 hover:text-cyan-400 transition-all">Pricing</button>
            <button onClick={() => onLogin('analyst@askless.ai')} className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-500 hover:text-cyan-400 transition-all">Console</button>
            <button 
              onClick={onStart}
              className="px-10 py-4 bg-white text-black hover:bg-cyan-400 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95"
            >
              Initialize Analysis
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-40 pb-20 overflow-hidden">
        {/* Animated Particles */}
        <div className="absolute inset-0 -z-10 opacity-30">
          {[...Array(15)].map((_, i) => (
            <div key={i} className="particle w-1 h-1" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 20}s` }}></div>
          ))}
        </div>
        
        <FloatingArtifact delay={0} type="heatmap" />
        <FloatingArtifact delay={2} type="bars" />
        <FloatingArtifact delay={4} type="heatmap" />
        <FloatingArtifact delay={6} type="bars" />

        <div className="max-w-7xl mx-auto px-10 text-center relative z-10">
          <div className="mb-14 inline-flex items-center gap-4 px-6 py-2 rounded-full glass-card text-cyan-400 group cursor-pointer hover:bg-white/5 transition-all">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
            <span className="font-bold text-[9px] uppercase tracking-[0.3em] font-mono">Kernel v4.2.0: Multi-table autonomous joins are live</span>
            <i className="fas fa-chevron-right text-[10px] opacity-40 group-hover:translate-x-1 transition-transform"></i>
          </div>

          <h1 className="text-7xl md:text-[140px] font-black text-white tracking-tighter mb-14 leading-[0.8] uppercase italic">
            Your data just <br/> got <span className="gradient-text text-glow-electric">dangerous.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-400 max-w-4xl mx-auto mb-20 leading-relaxed font-medium">
            Autonomous analysis that finds leverage humans miss. <br className="hidden md:block"/> 
            Pandas-grade code. Plotly visuals. Business truth. <span className="text-white italic">Zero fluff.</span>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
            <button onClick={onStart} className="w-full sm:w-auto px-16 py-8 bg-gradient-to-r from-violet-600 to-cyan-500 hover:scale-105 text-white rounded-[32px] font-black text-sm uppercase tracking-[0.3em] transition-all shadow-[0_20px_60px_-15px_rgba(124,58,237,0.4)] active:scale-95 flex items-center justify-center gap-4">
              Access The Engine — Free
              <i className="fas fa-bolt text-xs"></i>
            </button>
            <button className="w-full sm:w-auto px-16 py-8 glass-card text-white rounded-[32px] font-black text-sm uppercase tracking-[0.3em] transition-all hover:bg-white/10 group">
              Watch 45-Second Demo
              <i className="fas fa-play text-[10px] ml-4 opacity-40 group-hover:opacity-100 transition-opacity"></i>
            </button>
          </div>
        </div>
      </section>

      {/* Visual Intelligence Core (NEW - Aligned to Prompt) */}
      <section className="py-48 bg-gradient-to-b from-black/40 to-transparent">
        <div className="max-w-7xl mx-auto px-10">
           <div className="flex flex-col lg:flex-row items-end justify-between gap-10 mb-24">
              <div className="max-w-3xl">
                 <span className="text-[10px] font-black uppercase text-cyan-500 tracking-[0.6em] mb-4 block">Visual Intelligence Core</span>
                 <h2 className="text-5xl md:text-8xl font-black text-white uppercase italic tracking-tighter leading-none">Types of <br/> <span className="text-slate-700">Visualizations.</span></h2>
              </div>
              <p className="text-slate-500 text-lg font-medium max-w-sm lg:text-right italic">Publication-grade rendering across the entire scientific spectrum.</p>
           </div>

           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: "Basic Chart Types", icon: "fa-chart-bar", items: ["Quickly summarize data", "Line & Bar plots", "Scatter & Pie", "Histogram & Box Plots"], color: "text-blue-400" },
                { title: "Advanced Visuals", icon: "fa-project-diagram", items: ["Deeper insights", "Maps & Networks", "Treemaps & Gantt", "High-res 3D Plots"], color: "text-emerald-400" },
                { title: "Interactive Hub", icon: "fa-mouse-pointer", items: ["Dynamic Dashboards", "Plotly Engine", "Bokeh Interactive", "Dash Reactive UI"], color: "text-violet-400" },
                { title: "Specialized Labs", icon: "fa-microscope", items: ["Scientific Libraries", "Seaborn Stats", "Geopandas Spatial", "NetworkX Relational"], color: "text-pink-400" }
              ].map((cat, i) => (
                <div key={i} className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                   <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-xl mb-10 ${cat.color} group-hover:scale-110 transition-transform`}>
                      <i className={`fas ${cat.icon}`}></i>
                   </div>
                   <h3 className="text-xl font-black text-white uppercase tracking-tight italic mb-8">{cat.title}</h3>
                   <ul className="space-y-4">
                      {cat.items.map((item, idx) => (
                        <li key={item} className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-widest ${idx === 0 ? 'text-slate-400' : 'text-slate-600 group-hover:text-slate-500'} transition-colors`}>
                           {idx === 0 ? <i className="fas fa-caret-right text-cyan-500"></i> : <div className="w-1 h-1 rounded-full bg-slate-800"></div>}
                           {item}
                        </li>
                      ))}
                   </ul>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Connectivity Lattice Section */}
      <section className="py-48 border-t border-white/5 bg-black/40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-10">
           <div className="text-center mb-24">
              <h2 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter mb-8">Establish <span className="text-cyan-500">Universal</span> Bridges.</h2>
              <p className="text-xl text-slate-500 font-medium">Connect any source. Automate every analysis. Zero latency handshakes.</p>
           </div>
           
           <div className="grid md:grid-cols-2 gap-20">
              {/* Formats */}
              <div className="space-y-10">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-cyan-400">
                       <i className="fas fa-file-code"></i>
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight italic">Extreme Format Support</h3>
                 </div>
                 <div className="grid grid-cols-4 gap-4">
                    {['CSV', 'EXCEL', 'JSON', 'TXT', 'PDF', 'PNG', 'JPG', 'R'].map(f => (
                       <div key={f} className="p-6 rounded-2xl glass-card border border-white/5 flex flex-col items-center gap-4 hover:border-cyan-500/30 transition-all group">
                          <i className={`fas ${f === 'PDF' ? 'fa-file-pdf' : (f === 'PNG' ? 'fa-file-image' : 'fa-file-alt')} text-2xl text-slate-700 group-hover:text-cyan-400 transition-colors`}></i>
                          <span className="text-[10px] font-black text-slate-500 tracking-widest">{f}</span>
                       </div>
                    ))}
                 </div>
                 <p className="text-slate-500 text-sm italic font-medium">Native OCR and structural mapping for unstructured PDF/Image frames included.</p>
              </div>

              {/* Connectors */}
              <div className="space-y-10">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-violet-400">
                       <i className="fas fa-network-wired"></i>
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight italic">Enterprise Cloud Connectors</h3>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    {[
                       { name: 'Snowflake', icon: 'fa-snowflake' },
                       { name: 'BigQuery', icon: 'fa-database' },
                       { name: 'Postgres', icon: 'fa-server' },
                       { name: 'OneDrive', icon: 'fa-cloud' }
                    ].map(c => (
                       <div key={c.name} className="p-8 rounded-[32px] glass-card border border-white/5 flex items-center gap-6 group hover:bg-white/5 transition-all">
                          <i className={`fas ${c.icon} text-3xl text-slate-700 group-hover:text-violet-400`}></i>
                          <span className="text-xs font-black text-white uppercase tracking-widest italic">{c.name}</span>
                       </div>
                    ))}
                 </div>
                 <p className="text-slate-500 text-sm italic font-medium">Read-only tunnels to Snowflake, BigQuery, Postgres, and full OneDrive/GDrive syncing.</p>
              </div>
           </div>
        </div>
      </section>

      {/* Mini Playground Teaser */}
      <section className="py-48 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-10 relative z-10">
          <div className="text-center mb-24">
             <h2 className="text-5xl md:text-8xl font-black text-white mb-10 uppercase italic tracking-tighter">Ask Anything. <br/> <span className="gradient-text">Get Business Truth.</span></h2>
          </div>
          
          <div className="glass-card rounded-[48px] overflow-hidden shadow-2xl neon-border-cyan group">
             <div className="px-10 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex gap-2">
                   <div className="w-3 h-3 rounded-full bg-red-500/30"></div>
                   <div className="w-3 h-3 rounded-full bg-yellow-500/30"></div>
                   <div className="w-3 h-3 rounded-full bg-green-500/30"></div>
                </div>
                <div className="font-mono text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Askless Intelligence Sandbox v4.2</div>
             </div>
             <div className="p-12 space-y-12">
                <div className="flex gap-8">
                   <div className="w-12 h-12 rounded-full bg-white/10 shrink-0 border border-white/10"></div>
                   <div className="flex-1">
                      <div className="px-8 py-5 bg-white/5 rounded-3xl text-slate-300 italic font-medium border border-white/5 text-lg">
                        "Analyze our SQL cohort data and tell me which acquisition channel has the highest LTV trajectory over 12 months..."
                      </div>
                   </div>
                </div>
                <div className="flex gap-8">
                   <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/20">
                      <i className="fas fa-bolt text-white text-xs"></i>
                   </div>
                   <div className="flex-1 space-y-10">
                      <div className="font-mono text-[13px] text-cyan-400 leading-relaxed bg-black/40 p-8 rounded-3xl border border-white/5">
                        <span className="text-slate-500 italic block mb-4"># Computing kernel initialized...</span>
                        {`import pandas as pd
df = pd.read_sql("SELECT channel, revenue, created_at FROM orders")
cohorts = df.groupby(['channel', df.created_at.dt.to_period('M')]).agg({'revenue': 'sum'})
# Channel 'Direct' shows 3.8x higher LTV compared to Paid-Ads.`}
                      </div>
                      <div className="p-10 bg-violet-500/5 border border-violet-500/20 rounded-[40px] relative overflow-hidden group-hover:bg-violet-500/10 transition-colors">
                         <div className="absolute top-6 right-8 text-[9px] font-black uppercase tracking-widest text-violet-500">Live Visual Artifact</div>
                         <div className="h-48 flex items-end gap-3 mt-4">
                            {[20, 45, 30, 60, 50, 85, 70, 95].map((h, i) => (
                               <div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-violet-600 to-cyan-500 shadow-lg" style={{ height: `${h}%` }}></div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-48 border-y border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto px-10">
          <div className="flex flex-wrap justify-center gap-20 opacity-40 grayscale contrast-150 mb-48">
             <span className="text-3xl font-black text-white tracking-tighter uppercase italic">Stripe</span>
             <span className="text-3xl font-black text-white tracking-tighter uppercase italic">Notion</span>
             <span className="text-3xl font-black text-white tracking-tighter uppercase italic">Brex</span>
             <span className="text-3xl font-black text-white tracking-tighter uppercase italic">Ramp</span>
             <span className="text-3xl font-black text-white tracking-tighter uppercase italic">Vercel</span>
          </div>

          <div className="grid md:grid-cols-3 gap-16">
            {[
              { name: "Justin Kan", role: "CEO @ Goat", quote: "Askless is like having a $250k/year data scientist in my pocket. I don't wait for reports anymore. I just know." },
              { name: "Suhail Doshi", role: "Founder @ Mighty", quote: "The code quality is surprisingly deterministic. It's the first AI analyst I actually trust with our production SQL." },
              { name: "Sarah Miller", role: "Founder @ Lumina", quote: "We replaced our entire manual reporting workflow in 48 hours. The ROI on our analysis speed is infinite." }
            ].map((test, i) => (
              <div key={i} className="space-y-10 group">
                 <div className="text-cyan-500 text-xs flex gap-1">
                   {[...Array(5)].map((_, j) => <i key={j} className="fas fa-star"></i>)}
                 </div>
                 <p className="text-2xl font-medium text-slate-200 leading-relaxed italic group-hover:text-white transition-colors">"{test.quote}"</p>
                 <div className="flex items-center gap-5 pt-4">
                    <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-black italic text-cyan-400">{test.name[0]}</div>
                    <div>
                       <h4 className="text-white font-black uppercase text-xs tracking-widest">{test.name}</h4>
                       <p className="text-slate-500 font-bold uppercase text-[9px] tracking-widest">{test.role}</p>
                    </div>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-72 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/20 to-transparent"></div>
        <div className="max-w-5xl mx-auto text-center relative z-10 px-10">
          <h2 className="text-7xl md:text-[140px] font-black text-white mb-20 tracking-tighter uppercase italic leading-[0.8]">Stop guessing. <br/> <span className="gradient-text">Start knowing.</span></h2>
          <div className="flex flex-col items-center gap-14">
            <button onClick={onStart} className="px-24 py-10 bg-white text-black rounded-[40px] font-black text-xl uppercase tracking-[0.3em] shadow-[0_40px_80px_-20px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-all">
              Launch Free Kernel
            </button>
            <div className="flex gap-16 opacity-40">
               <div className="flex flex-col items-center gap-4">
                  <i className="fas fa-shield-virus text-3xl text-white"></i>
                  <span className="text-[9px] font-black uppercase text-white tracking-widest">SOC 2 TYPE II</span>
               </div>
               <div className="flex flex-col items-center gap-4">
                  <i className="fas fa-lock text-3xl text-white"></i>
                  <span className="text-[9px] font-black uppercase text-white tracking-widest">AES-256 BANK GRADE</span>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-32 border-t border-white/5 bg-[#050110]">
        <div className="max-w-7xl mx-auto px-10">
           <div className="flex flex-col md:flex-row justify-between items-start gap-20 mb-32">
              <div className="space-y-8">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-cyan-500 rounded-lg flex items-center justify-center">
                    <i className="fas fa-microchip text-white text-[9px]"></i>
                  </div>
                  <span className="font-black text-white text-2xl tracking-tighter uppercase italic">Askless</span>
                </div>
                <p className="text-slate-500 font-medium max-w-xs leading-relaxed">The elite AI data partner for founders who are allergic to fluff.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-20">
                 <div className="space-y-6">
                    <h5 className="text-white font-black uppercase text-[10px] tracking-widest">Technology</h5>
                    <ul className="space-y-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                       <li><button className="hover:text-white transition-all">Kernel v4.2</button></li>
                       <li><button className="hover:text-white transition-all">Artifacts</button></li>
                       <li><button className="hover:text-white transition-all">Security</button></li>
                    </ul>
                 </div>
                 <div className="space-y-6">
                    <h5 className="text-white font-black uppercase text-[10px] tracking-widest">Connectors</h5>
                    <ul className="space-y-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                       <li><button className="hover:text-white transition-all">Snowflake</button></li>
                       <li><button className="hover:text-white transition-all">BigQuery</button></li>
                       <li><button className="hover:text-white transition-all">PostgreSQL</button></li>
                    </ul>
                 </div>
              </div>
           </div>
           <p className="text-[10px] text-slate-900 font-black uppercase tracking-[1em] text-center">© 2025 ASKLESS AI INC. THE FUTURE IS DETERMINISTIC.</p>
        </div>
      </footer>
    </main>
  );
}
