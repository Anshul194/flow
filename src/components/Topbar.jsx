import { useFlowStore } from '../store/useFlowStore';
import {
    Save, Undo2, Redo2, Play, Square, Trash2, Layout, Map, Grid,
    Magnet, Keyboard, FileText, Download, Upload, ZoomIn, ZoomOut
} from 'lucide-react';

export default function Topbar({ rfInstance }) {
    const {
        flowName, setFlowName, isSaved, saveFlow, undo, redo, clearCanvas,
        runFlow, resetStatuses, showMinimap, setShowMinimap,
        snapToGrid, setSnapToGrid, showGrid, setShowGrid,
        setShowShortcuts, setShowTemplates, nodes, edges,
        addToast, history, historyIndex, executionMode,
    } = useFlowStore();

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < history.length - 1;

    const handleExport = () => {
        if (!rfInstance) return;
        const flow = rfInstance.toObject();
        const blob = new Blob([JSON.stringify({ ...flow, flowName }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${flowName.replace(/\s+/g, '-').toLowerCase()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        addToast('Flow exported!', 'success');
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const data = JSON.parse(ev.target.result);
                    useFlowStore.getState().loadTemplate({
                        name: data.flowName || file.name,
                        nodes: data.nodes || [],
                        edges: data.edges || [],
                    });
                } catch {
                    addToast('Invalid flow file', 'error');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    };

    const handleFitView = () => {
        if (rfInstance) rfInstance.fitView({ padding: 0.15, duration: 400 });
    };

    return (
        <div className="topbar">
            {/* Logo */}
            <div className="topbar-logo">
                <div className="topbar-logo-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <span className="topbar-logo-text">Flow<span>Craft</span></span>
            </div>

            <div className="topbar-divider" />

            {/* Flow name editor */}
            <div className="topbar-flow-name">
                <FileText size={13} color="var(--text-muted)" />
                <input
                    value={flowName}
                    onChange={(e) => setFlowName(e.target.value)}
                    onBlur={saveFlow}
                />
            </div>

            {/* Save status */}
            <div className={`flow-status ${isSaved ? 'saved' : 'unsaved'}`}>
                <div className="flow-status-dot" />
                {isSaved ? 'Saved' : 'Unsaved'}
            </div>

            <div className="topbar-divider" />

            {/* Edit actions */}
            <div className="topbar-center">
                <button className="topbar-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
                    <Undo2 size={14} />
                    <span>Undo</span>
                </button>
                <button className="topbar-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)">
                    <Redo2 size={14} />
                    <span>Redo</span>
                </button>

                <div className="topbar-divider" />

                {/* View toggles */}
                <button
                    className={`topbar-btn hide-mobile ${showMinimap ? 'active' : ''}`}
                    onClick={() => setShowMinimap(!showMinimap)}
                    title="Toggle Minimap"
                >
                    <Map size={14} />
                    <span>Map</span>
                </button>
                <button
                    className={`topbar-btn hide-mobile ${showGrid ? 'active' : ''}`}
                    onClick={() => setShowGrid(!showGrid)}
                    title="Toggle Grid"
                >
                    <Grid size={14} />
                    <span>Grid</span>
                </button>
                <button
                    className={`topbar-btn hide-mobile ${snapToGrid ? 'active' : ''}`}
                    onClick={() => setSnapToGrid(!snapToGrid)}
                    title="Snap to Grid"
                >
                    <Magnet size={14} />
                    <span>Snap</span>
                </button>

                <div className="topbar-divider" />

                <button className="topbar-btn hide-mobile" onClick={handleFitView} title="Fit View">
                    <Layout size={14} />
                    <span>Fit</span>
                </button>
                <button className="topbar-btn" onClick={() => setShowTemplates(true)} title="Templates">
                    <FileText size={14} />
                    <span>Templates</span>
                </button>
                <button className="topbar-btn hide-mobile" onClick={() => setShowShortcuts(true)} title="Keyboard Shortcuts">
                    <Keyboard size={14} />
                    <span>Shortcuts</span>
                </button>
            </div>

            {/* Stats */}
            <div className="stats-bar">
                <div className="stat-item">
                    <span className="stat-value">{nodes.length}</span>
                    <span>nodes</span>
                </div>
                <div className="stat-item">
                    <span className="stat-value">{edges.length}</span>
                    <span>edges</span>
                </div>
            </div>

            <div className="topbar-divider" />

            {/* Right actions */}
            <div className="topbar-right">
                <button className="topbar-btn hide-mobile" onClick={handleImport} title="Import Flow">
                    <Upload size={14} />
                    <span>Import</span>
                </button>
                <button className="topbar-btn hide-mobile" onClick={handleExport} title="Export Flow">
                    <Download size={14} />
                    <span>Export</span>
                </button>
                <button className="topbar-btn hide-mobile danger" onClick={clearCanvas} title="Clear Canvas">
                    <Trash2 size={14} />
                    <span>Clear</span>
                </button>
                <button className="topbar-btn" onClick={saveFlow} title="Save (Ctrl+S)">
                    <Save size={14} />
                    <span>Save</span>
                </button>
                <button className="topbar-btn-primary" onClick={runFlow} title="Run flow">
                    <Play size={14} />
                    <span>Run Flow</span>
                </button>
            </div>
        </div>
    );
}
