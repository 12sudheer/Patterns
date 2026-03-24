
import React from 'react';
import { TrendingUp, AlertTriangle, Layout, Clock, Star, EyeOff, Repeat, MessageSquare } from 'lucide-react';

interface Rule {
  rule_type: string;
  rule_text: string;
  rule_config: any;
}

const AgentRulesList: React.FC<{ rules: Rule[] }> = ({ rules }) => {
  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'track': return <TrendingUp size={14} className="text-blue-400" />;
      case 'alert': return <AlertTriangle size={14} className="text-red-400" />;
      case 'format': return <Layout size={14} className="text-emerald-400" />;
      case 'schedule': return <Clock size={14} className="text-violet-400" />;
      case 'priority': return <Star size={14} className="text-yellow-400" />;
      case 'ignore': return <EyeOff size={14} className="text-gray-400" />;
      case 'compare': return <Repeat size={14} className="text-pink-400" />;
      case 'tone': return <MessageSquare size={14} className="text-cyan-400" />;
      default: return <TrendingUp size={14} className="text-indigo-400" />;
    }
  };

  if (rules.length === 0) {
    return (
      <div className="space-y-4">
        <div className="p-10 text-center rounded-[32px] bg-white/[0.02] border border-white/5">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">No active rules parsed yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {rules.map((rule, i) => (
        <div key={i} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-4 hover:bg-white/[0.05] transition-all group">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            {getIcon(rule.rule_type)}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">{rule.rule_type}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            </div>
            <p className="text-xs font-bold text-white tracking-tight italic leading-relaxed">{rule.rule_text}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AgentRulesList;
