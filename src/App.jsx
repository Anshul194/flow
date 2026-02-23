import { useState, useCallback, useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Layers } from 'lucide-react';

import { useFlowStore } from './store/useFlowStore';
import Topbar from './components/Topbar';
import Sidebar, { toggleSidebar } from './components/Sidebar';
import FlowCanvas from './components/FlowCanvas';
import PropertiesPanel from './components/PropertiesPanel';
import ToastContainer from './components/ToastContainer';
import ShortcutsModal from './components/ShortcutsModal';
import TemplatesModal from './components/TemplatesModal';

export default function App() {
  const [rfInstance, setRfInstance] = useState(null);
  const { showProperties, showShortcuts, showTemplates, loadFlow } = useFlowStore();

  useEffect(() => { loadFlow(); }, []);

  const handleInit = useCallback((instance) => { setRfInstance(instance); }, []);

  return (
    <ReactFlowProvider>
      <div className="app-wrapper">
        <Topbar rfInstance={rfInstance} />

        <div className="app-body" style={{ position: 'relative' }}>
          <Sidebar />
          <FlowCanvas onInit={handleInit} />
          {showProperties && <PropertiesPanel />}

          {/* Mobile FAB – opens sidebar drawer */}
          <button
            className="mobile-fab"
            onClick={toggleSidebar}
            title="Add node"
            aria-label="Open node palette"
          >
            <Layers size={20} />
          </button>
        </div>
      </div>

      {showShortcuts && <ShortcutsModal />}
      {showTemplates && <TemplatesModal />}
      <ToastContainer />
    </ReactFlowProvider>
  );
}
