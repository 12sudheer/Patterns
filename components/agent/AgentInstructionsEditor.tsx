
import React, { useState } from 'react';
import { api } from '../../services/api.ts';
import { Save, Sparkles } from 'lucide-react';

interface AgentInstructionsEditorProps {
  userId: string;
  initialText: string;
  onSave: () => void;
}

const AgentInstructionsEditor: React.FC<AgentInstructionsEditorProps> = ({ userId, initialText, onSave }) => {
  const [text, setText] = useState(initialText);
  const [isSaving, setIsSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setIsParsing(true);
    try {
      // 1. Parse instructions via AI
      const rules = await api.agent.parseInstructions(text);
      // 2. Save both raw text and parsed rules
      await api.agent.saveInstructions(userId, text, rules);
      onSave();
    } catch (e) {
      console.error("Failed to save instructions", e);
    } finally {
      setIsSaving(false);
      setIsParsing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <textarea 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Example: Every Monday tell me my total revenue and new signups. Always compare to last week. Alert me if churn goes above 5%. I care most about MRR — show it first. Never use pie charts. Use Indian number format."
          className="w-full h-64 bg-black/40 border border-white/5 rounded-2xl p-6 text-gray-300 font-medium text-sm leading-relaxed focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all resize-none custom-scrollbar"
        />
        {isParsing && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-4">
              <Sparkles className="text-indigo-400 animate-pulse" size={32} />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">AI Brain Parsing Logic...</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold text-gray-600 italic">Plain English instructions override all default behaviors.</p>
        <button 
          onClick={handleSave}
          disabled={isSaving || !text.trim()}
          className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-3 disabled:opacity-50 active:scale-95"
        >
          {isSaving ? <div className="w-3 h-3 border-t-2 border-white rounded-full animate-spin"></div> : <Save size={14} />}
          Save & Update Agent
        </button>
      </div>
    </div>
  );
};

export default AgentInstructionsEditor;
