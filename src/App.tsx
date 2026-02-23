import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AgentProvider } from './context/AgentContext';
import AgentSidebar from './components/AgentSidebar';
import AddAgentModal from './components/AddAgentModal';
import Dashboard from './pages/Dashboard';
import AgentView from './pages/AgentView';
import { useAgents } from './context/AgentContext';

function AppShell() {
  const [showAddModal, setShowAddModal] = useState(false);
  const { addAgent } = useAgents();

  // Ctrl+K to toggle agent quick-switch (opens add modal for now)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowAddModal(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <AgentSidebar onAddAgent={() => setShowAddModal(true)} />
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/agent/:agentId" element={<AgentView />} />
        </Routes>
      </main>
      {showAddModal && (
        <AddAgentModal
          onClose={() => setShowAddModal(false)}
          onSave={addAgent}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AgentProvider>
        <AppShell />
      </AgentProvider>
    </BrowserRouter>
  );
}
