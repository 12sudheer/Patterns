
import React, { useState } from 'react';

interface PricingPageProps {
  onBack: () => void;
  onSelectPlan: (plan: string) => void;
}

const PricingPage: React.FC<PricingPageProps> = ({ onBack, onSelectPlan }) => {
  const [isYearly, setIsYearly] = useState(true);

  const faqs = [
    { q: "Is Askless SOC 2 Type II compliant?", a: "Yes. Askless handles enterprise-grade data security with full encryption and regular audits. Your data is isolated in separate virtual containers." },
    { q: "Can I connect my live production DB?", a: "Askless supports read-only, SSH-tunneled connections to Snowflake, BigQuery, MySQL, and PostgreSQL with fine-grained access control." },
    { q: "How does the AI handle huge schemas?", a: "Askless builds a semantic map of your metadata (schema discovery). It identifies table relationships and primary keys automatically before writing queries." },
    { q: "Is my data used for model training?", a: "Never. We use enterprise-tier LLM deployments where customer data is strictly excluded from training pipelines. Your business truth is yours." }
  ];

  return (
    <div className="min-h-screen bg-[#050110] py-40 px-10 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl aspect-square bg-violet-600/5 blur-[160px] rounded-full pointer-events-none -z-10"></div>

      <div className="max-w-7xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-4 text-slate-500 hover:text-cyan-400 mb-24 transition-all group font-black text-[10px] uppercase tracking-[0.4em]"
        >
          <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
          Return To Console
        </button>

        <div className="text-center mb-32">
          <h1 className="text-6xl md:text-9xl font-black mb-12 tracking-tighter uppercase leading-[0.8] italic">
            Elite Analysis. <br/> <span className="gradient-text">Deterministic Pricing.</span>
          </h1>
          <p className="text-2xl text-slate-400 max-w-4xl mx-auto font-medium leading-relaxed">
            Choose the kernel capacity your business demands. Start small, scale as your leverage grows.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-8 mt-20">
            <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${!isYearly ? 'text-white' : 'text-slate-600'}`}>Monthly</span>
            <button 
              onClick={() => setIsYearly(!isYearly)}
              className="w-16 h-8 rounded-full bg-slate-900 border border-white/10 p-1 relative transition-all"
            >
              <div className={`w-6 h-6 rounded-full bg-cyan-500 transition-transform shadow-[0_0_15px_rgba(6,182,212,0.5)] ${isYearly ? 'translate-x-8' : 'translate-x-0'}`}></div>
            </button>
            <div className="flex items-center gap-4">
              <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${isYearly ? 'text-white' : 'text-slate-600'}`}>Yearly</span>
              <span className="px-4 py-1.5 bg-cyan-500/10 text-cyan-400 text-[9px] font-black uppercase rounded-full border border-cyan-500/20">Save 20%</span>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-4 gap-8 mb-48">
          {[
            { name: "Explorer", price: 0, desc: "For individual research and local file parsing.", features: ["25 messages / mo", "File-only storage", "Basic Notebooks", "Community Artifacts", "4GB Kernel RAM"], cta: "Deploy Now" },
            { name: "Pro Analyst", price: isYearly ? 40 : 50, desc: "For professional data scientists and founders.", features: ["Unlimited messages", "Access to Pro Kernel", "Live DB Connectors", "Vector Export", "32GB Kernel RAM", "Priority Execution"], featured: true, cta: "Sign Up Pro" },
            { name: "Team Hub", price: isYearly ? 400 : 500, desc: "For collaborative data teams.", features: ["5 Shared Workspaces", "Shared Context Layer", "Custom Data Dictionary", "5 Editor Seats", "SSO/SAML Integration", "Audit Logging"], cta: "Go Team" },
            { name: "Enterprise", price: "Custom", desc: "For global scale custom deployments.", features: ["Unlimited Agents", "Dedicated Instance", "Air-gapped Support", "24/7 Support SLA", "VPC Deployment", "White Glove Onboarding"], cta: "Contact Sales" }
          ].map((plan, i) => (
            <div key={i} className={`p-14 rounded-[56px] border transition-all flex flex-col ${plan.featured ? 'bg-gradient-to-br from-violet-900/40 to-cyan-900/40 border-cyan-500/30 shadow-[0_40px_100px_rgba(6,182,212,0.15)] scale-105 relative z-10' : 'bg-slate-900/40 border-white/5 hover:border-white/10'}`}>
              <h3 className="text-[10px] font-black uppercase tracking-[0.5em] mb-10 text-slate-500 italic">{plan.name}</h3>
              <div className="mb-10">
                {typeof plan.price === 'string' ? (
                  <span className="text-4xl font-black tracking-tighter uppercase italic text-white">{plan.price}</span>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="text-7xl font-black tracking-tighter text-white italic">${plan.price}</span>
                    <span className="text-[10px] font-black uppercase opacity-60 tracking-widest text-slate-400">/mo</span>
                  </div>
                )}
              </div>
              <p className={`text-sm font-medium mb-12 leading-relaxed ${plan.featured ? 'text-cyan-100' : 'text-slate-500'}`}>{plan.desc}</p>
              <ul className="space-y-6 mb-16 flex-1">
                {plan.features.map((f, fi) => (
                  <li key={fi} className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
                    <i className={`fas fa-check ${plan.featured ? 'text-cyan-400' : 'text-violet-500'}`}></i>
                    {f}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => onSelectPlan(plan.name)}
                className={`w-full py-6 rounded-[24px] font-black text-[10px] uppercase tracking-[0.3em] transition-all active:scale-95 ${plan.featured ? 'bg-white text-black hover:bg-cyan-400' : 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-xl shadow-cyan-600/20'}`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto mb-40">
           <h2 className="text-center text-5xl font-black text-white mb-24 tracking-tighter uppercase italic">Frequently <span className="text-slate-600">Asked.</span></h2>
           <div className="space-y-6">
              {faqs.map((faq, i) => (
                <details key={i} className="group rounded-[40px] glass-card p-10 cursor-pointer hover:border-cyan-500/20 transition-all">
                  <summary className="flex items-center justify-between font-black text-white text-xl tracking-tight list-none uppercase italic">
                    {faq.q}
                    <i className="fas fa-plus text-cyan-500 transition-transform group-open:rotate-45"></i>
                  </summary>
                  <p className="mt-8 text-slate-400 leading-relaxed font-medium text-lg">{faq.a}</p>
                </details>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
