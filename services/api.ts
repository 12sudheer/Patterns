
const API_BASE = '/api';

export const api = {
  auth: {
    login: (email: string) => fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    }).then(res => res.json()),
    me: (email: string) => fetch(`${API_BASE}/auth/me?email=${email}`).then(res => res.json())
  },
  chat: {
    getConversations: (userId: string) => fetch(`${API_BASE}/chat/conversations?userId=${userId}`).then(res => res.json()),
    createConversation: (userId: string, title?: string) => fetch(`${API_BASE}/chat/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, title })
    }).then(res => res.json()),
    getMessages: (id: string) => fetch(`${API_BASE}/chat/conversations/${id}/messages`).then(res => res.json()),
    deleteConversation: (id: string) => fetch(`${API_BASE}/chat/conversations/${id}`, { method: 'DELETE' }).then(res => res.json()),
    renameConversation: (id: string, title: string) => fetch(`${API_BASE}/chat/conversations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    }).then(res => res.json()),
    saveMessage: (conversationId: string, role: string, content: string, analysis?: any) => fetch(`${API_BASE}/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, content, analysis })
    }).then(res => res.json())
  },
  files: {
    upload: (userId: string, conversationId: string, file: File) => {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('conversationId', conversationId);
      formData.append('file', file);
      return fetch(`${API_BASE}/files/upload`, {
        method: 'POST',
        body: formData
      }).then(res => res.json());
    },
    getFiles: (userId: string) => fetch(`${API_BASE}/files?userId=${userId}`).then(res => res.json())
  },
  agent: {
    getConfig: (userId: string) => fetch(`${API_BASE}/agent/config?userId=${userId}`).then(res => res.json()),
    updateConfig: (userId: string, config: any) => fetch(`${API_BASE}/agent/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...config })
    }).then(res => res.json()),
    getFindings: (userId: string) => fetch(`${API_BASE}/agent/findings?userId=${userId}`).then(res => res.json()),
    getInstructions: (userId: string) => fetch(`${API_BASE}/agent/instructions?userId=${userId}`).then(res => res.json()),
    saveInstructions: (userId: string, rawText: string, parsedRules: any[]) => fetch(`${API_BASE}/agent/instructions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, rawText, parsedRules })
    }).then(res => res.json()),
    parseInstructions: (rawText: string) => fetch(`${API_BASE}/agent/instructions/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawText })
    }).then(res => res.json()),
    getWatched: (userId: string) => fetch(`${API_BASE}/agent/watched?userId=${userId}`).then(res => res.json()),
    watchMetric: (userId: string, metric: any) => fetch(`${API_BASE}/agent/watched`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...metric })
    }).then(res => res.json()),
    runNow: (userId: string) => fetch(`${API_BASE}/agent/run-now`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    }).then(res => res.json())
  }
};
