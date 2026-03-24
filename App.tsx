
import React, { useState, useEffect, useMemo } from 'react';
import LandingPage from './components/LandingPage';
import ChatInterface from './components/ChatInterface';
import PricingPage from './components/PricingPage';
import FeaturesPage from './components/FeaturesPage';
import AgentPage from './components/agent/AgentPage';
import { Project } from './types.ts';
import { api } from './services/api.ts';

const csvSessionCache: Record<string, string> = {};

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'chat' | 'pricing' | 'features' | 'agent'>('landing');
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedUserStr = localStorage.getItem('askless_user');
    if (savedUserStr && savedUserStr !== 'undefined') {
      try {
        const savedUser = JSON.parse(savedUserStr);
        if (savedUser?.email) {
          api.auth.me(savedUser.email).then(userData => {
            if (userData) {
              setUser(userData);
              loadProjects(userData.id, userData.email);
            }
          });
        }
      } catch (e) {
        console.warn("Storage hydration failed, starting fresh.");
      }
    }
  }, []);

  const loadProjects = async (userId: string, userEmail: string) => {
    let conversations = await api.chat.getConversations(userId);
    
    if (conversations.length === 0) {
      const newConv = await api.chat.createConversation(userId, 'Initial Analysis');
      conversations = [newConv];
    }

    const projects: Project[] = await Promise.all(conversations.map(async (c: any) => {
      const messages = await api.chat.getMessages(c.id);
      return {
        id: c.id,
        name: c.title,
        ownerEmail: userEmail,
        datasets: [],
        messages: messages.map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: m.created_at * 1000,
          analysis: m.role === 'assistant' ? {
            codes: { python: '', r: '', sql: '' },
            explanation: m.content,
            visualizations: m.charts || [],
            tableData: m.tables || [],
            insights: m.insights || [],
            suggestions: m.suggestions || []
          } : undefined
        })),
        createdAt: c.created_at * 1000,
        workspaceId: 'personal',
        language: c.language || 'English'
      };
    }));

    setAllProjects(projects);
    if (projects.length > 0) {
      setCurrentProjectId(projects[0].id);
    }
  };

  const handleLogin = async (email: string) => {
    setIsLoading(true);
    try {
      const userData = await api.auth.login(email);
      setUser(userData);
      localStorage.setItem('askless_user', JSON.stringify(userData));
      await loadProjects(userData.id, userData.email);
      setView('chat');
    } catch (e) {
      console.error("Login failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentProjectId(null);
    localStorage.removeItem('askless_user');
    setView('landing');
  };

  const currentProject = useMemo(() => {
    if (!currentProjectId) return allProjects[0] || null;
    return allProjects.find(p => p.id === currentProjectId) || allProjects[0] || null;
  }, [allProjects, currentProjectId]);

  const handleNewChat = async () => {
    if (!user) return;
    const newConv = await api.chat.createConversation(user.id, 'New Analysis');
    const newProject: Project = {
      id: newConv.id,
      name: newConv.title,
      ownerEmail: user.email,
      datasets: currentProject ? [...currentProject.datasets] : [],
      messages: [],
      createdAt: newConv.created_at * 1000,
      workspaceId: 'personal',
      language: currentProject?.language || 'English'
    };
    setAllProjects([newProject, ...allProjects]);
    setCurrentProjectId(newProject.id);
    setView('chat');
  };

  const handleUpdateProject = (updated: Project) => {
    const newProjects = allProjects.map(p => p.id === updated.id ? updated : p);
    setAllProjects(newProjects);
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await api.chat.deleteConversation(id);
      const newProjects = allProjects.filter(p => p.id !== id);
      setAllProjects(newProjects);
      if (currentProjectId === id) {
        setCurrentProjectId(newProjects.length > 0 ? newProjects[0].id : null);
      }
    } catch (e) {
      console.error("Delete failed", e);
    }
  };

  const handleRenameProject = async (id: string, newTitle: string) => {
    try {
      await api.chat.renameConversation(id, newTitle);
      const newProjects = allProjects.map(p => p.id === id ? { ...p, name: newTitle } : p);
      setAllProjects(newProjects);
    } catch (e) {
      console.error("Rename failed", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 relative font-sans">
      {isLoading && (
        <div className="fixed inset-0 z-[1000] bg-[#020617] flex items-center justify-center">
          <div className="flex flex-col items-center gap-8">
            <div className="w-16 h-16 border-t-4 border-purple-600 rounded-full animate-spin"></div>
            <div className="text-center">
              <p className="text-white font-black text-[10px] uppercase tracking-[0.6em] animate-pulse">Initialising Askless Kernel</p>
              <p className="text-slate-500 text-[8px] font-bold uppercase tracking-widest mt-2">Connecting to secure sandbox...</p>
            </div>
          </div>
        </div>
      )}
      
      {view === 'landing' && (
        <LandingPage 
          onStart={() => handleLogin('founder@askless.ai')} 
          onLogin={handleLogin} 
          onPricing={() => setView('pricing')} 
          onFeatures={() => setView('features')} 
        />
      )}
      
      {view === 'pricing' && <PricingPage onBack={() => setView('landing')} onSelectPlan={() => handleLogin('founder@askless.ai')} />}
      
      {view === 'features' && <FeaturesPage onBack={() => setView('landing')} onStart={() => handleLogin('founder@askless.ai')} />}
      
      {view === 'agent' && user && (
        <AgentPage 
          user={user} 
          onBack={() => setView('chat')} 
        />
      )}

      {view === 'chat' && user && (
        currentProject ? (
          <ChatInterface 
            user={user} 
            project={currentProject} 
            allProjects={allProjects} 
            onBack={handleLogout} 
            onSelectProject={setCurrentProjectId} 
            onUpdateProject={handleUpdateProject} 
            onDeleteProject={handleDeleteProject}
            onRenameProject={handleRenameProject}
            onNewChat={handleNewChat} 
            onOpenAgent={() => setView('agent')}
          />
        ) : (
          <div className="flex h-screen items-center justify-center bg-slate-950">
            <div className="text-center">
               <i className="fas fa-spinner fa-spin text-purple-500 text-4xl mb-4"></i>
               <h2 className="text-white font-black uppercase tracking-widest text-sm">Resyncing Workspace</h2>
               <button onClick={() => setView('landing')} className="mt-4 text-slate-500 hover:text-white underline text-xs">Return Home</button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default App;
