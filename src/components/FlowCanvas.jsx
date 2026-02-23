import { useCallback, useRef, useState, useEffect } from 'react';
import {
    ReactFlow,
    Background,
    MiniMap,
    Controls,
    BackgroundVariant,
    useReactFlow,
    Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useFlowStore } from '../store/useFlowStore';
import { nodeTypes } from '../nodes';
import ContextMenu from './ContextMenu';
import { ZoomIn, ZoomOut, Maximize2, LayoutGrid, Move, Layers } from 'lucide-react';

export default function FlowCanvas({ onInit }) {
    const {
        nodes, edges,
        onNodesChange, onEdgesChange, onConnect,
        addNode, selectNode, selectEdge, clearSelection,
        showMinimap, snapToGrid, showGrid,
        isDraggingOver, setIsDraggingOver,
        pushHistory,
    } = useFlowStore();

    const reactFlowWrapper = useRef(null);
    const [menu, setMenu] = useState(null);
    const [zoom, setZoom] = useState(1);
    const isMobile = () => window.innerWidth <= 768;

    // ── Drop from sidebar ────────────────────────────────────────────────────
    const onDragOver = useCallback((e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setIsDraggingOver(true);
    }, [setIsDraggingOver]);

    const onDragLeave = useCallback((e) => {
        // only fire if leaving the wrapper entirely
        if (!reactFlowWrapper.current?.contains(e.relatedTarget)) {
            setIsDraggingOver(false);
        }
    }, [setIsDraggingOver]);

    const onDrop = useCallback((e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const type = e.dataTransfer.getData('application/reactflow');
        if (!type) return;
        const rf = window.__rfInstance;
        if (!rf) return;
        // Use client coords directly with screenToFlowPosition
        const flowPos = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
        addNode(type, flowPos);
        pushHistory();
    }, [addNode, setIsDraggingOver, pushHistory]);

    // ── Context menu (long-press on mobile via touch) ────────────────────────
    const longPressTimer = useRef(null);

    const onNodeContextMenu = useCallback((e, node) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
    }, []);

    const onPaneContextMenu = useCallback((e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY, nodeId: null });
    }, []);

    // ── Selection handlers ───────────────────────────────────────────────────
    const onNodeClick = useCallback((_, node) => selectNode(node), [selectNode]);
    const onEdgeClick = useCallback((_, edge) => selectEdge(edge), [selectEdge]);
    const onPaneClick = useCallback(() => { clearSelection(); setMenu(null); }, [clearSelection]);
    const onNodeDoubleClick = useCallback((_, node) => selectNode(node), [selectNode]);

    // ── Init ─────────────────────────────────────────────────────────────────
    const handleInit = useCallback((instance) => {
        window.__rfInstance = instance;
        onInit(instance);
        instance.on('viewportChange', ({ zoom: z }) => setZoom(z));
    }, [onInit]);

    // ── Keyboard shortcuts ───────────────────────────────────────────────────
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault(); useFlowStore.getState().undo();
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault(); useFlowStore.getState().redo();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault(); useFlowStore.getState().saveFlow();
            }
            if (e.key === 'Escape') { clearSelection(); setMenu(null); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [clearSelection]);

    // ── Fix 100dvh on mobile ─────────────────────────────────────────────────
    useEffect(() => {
        const setVH = () => {
            document.documentElement.style.setProperty('--real-vh', `${window.innerHeight * 0.01}px`);
        };
        setVH();
        window.addEventListener('resize', setVH);
        return () => window.removeEventListener('resize', setVH);
    }, []);

    const hasNodes = nodes.length > 0;

    return (
        <div
            className="canvas-area"
            ref={reactFlowWrapper}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
        >
            {isDraggingOver && <div className="drop-zone-active" />}

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={handleInit}
                nodeTypes={nodeTypes}
                onNodeClick={onNodeClick}
                onEdgeClick={onEdgeClick}
                onPaneClick={onPaneClick}
                onNodeDoubleClick={onNodeDoubleClick}
                onNodeContextMenu={onNodeContextMenu}
                onPaneContextMenu={onPaneContextMenu}
                snapToGrid={snapToGrid}
                snapGrid={[16, 16]}
                connectOnClick={false}
                deleteKeyCode={['Backspace', 'Delete']}
                multiSelectionKeyCode="Shift"
                selectionKeyCode="Shift"
                fitView
                fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
                defaultEdgeOptions={{ type: 'smoothstep', animated: false }}
                proOptions={{ hideAttribution: true }}
                panOnScroll={false}
                zoomOnPinch={true}
                panOnDrag={true}
                style={{ background: 'var(--bg-deep)' }}
            >
                {showGrid && (
                    <Background
                        variant={BackgroundVariant.Dots}
                        gap={24}
                        size={1.2}
                        color="rgba(255,255,255,0.04)"
                    />
                )}

                {showMinimap && (
                    <MiniMap
                        nodeColor={(n) => {
                            const colors = {
                                triggerNode: '#7c3aed', conditionNode: '#d97706',
                                actionNode: '#0891b2', apiNode: '#ea580c',
                                transformNode: '#059669', emailNode: '#0284c7',
                                delayNode: '#6366f1', codeNode: '#0f766e',
                                aiNode: '#7c3aed', databaseNode: '#16a34a',
                                webhookNode: '#9333ea', outputNode: '#dc2626',
                            };
                            return colors[n.type] || '#475569';
                        }}
                        maskColor="rgba(124, 58, 237, 0.07)"
                        position="bottom-right"
                        style={{ marginBottom: isMobile() ? 80 : 0 }}
                    />
                )}

                <Controls
                    position="bottom-left"
                    showInteractive={false}
                    style={{ marginBottom: isMobile() ? 80 : 0 }}
                />

                {/* Floating toolbar – rendered inside Panel so it's inside RF viewport */}
                <Panel position="top-center" style={{ margin: 0, padding: '12px 0 0 0' }}>
                    <CanvasToolbarInner zoom={zoom} />
                </Panel>
            </ReactFlow>

            {!hasNodes && (
                <div className="canvas-empty-state">
                    <div className="canvas-empty-icon">
                        <Layers size={28} color="var(--text-muted)" />
                    </div>
                    <div className="canvas-empty-title">Start Building Your Flow</div>
                    <div className="canvas-empty-desc">
                        {isMobile()
                            ? 'Tap the purple ＋ button to add nodes.'
                            : 'Drag nodes from the left panel, or choose a template.'}
                    </div>
                </div>
            )}

            {/* Context menu */}
            <ContextMenu menu={menu} setMenu={setMenu} rfInstance={window.__rfInstance} />
        </div>
    );
}

// ─── Inline floating toolbar ─────────────────────────────────────────────────
function CanvasToolbarInner({ zoom }) {
    const rf = useReactFlow();
    const { snapToGrid, setSnapToGrid, showGrid, setShowGrid, setShowTemplates } = useFlowStore();

    return (
        <div className="canvas-toolbar">
            <button className="canvas-toolbar-btn" onClick={() => rf.zoomIn({ duration: 300 })} title="Zoom In">
                <ZoomIn size={14} />
            </button>
            <button className="canvas-toolbar-btn" onClick={() => rf.zoomOut({ duration: 300 })} title="Zoom Out">
                <ZoomOut size={14} />
            </button>
            <button className="canvas-toolbar-btn" onClick={() => rf.fitView({ padding: 0.15, duration: 400 })} title="Fit">
                <Maximize2 size={14} />
            </button>
            <div className="canvas-toolbar-separator" />
            <button className={`canvas-toolbar-btn ${showGrid ? 'active' : ''}`} onClick={() => setShowGrid(!showGrid)} title="Grid">
                <LayoutGrid size={14} />
            </button>
            <button className={`canvas-toolbar-btn ${snapToGrid ? 'active' : ''}`} onClick={() => setSnapToGrid(!snapToGrid)} title="Snap">
                <Move size={14} />
            </button>
            <div className="canvas-toolbar-separator" />
            <button className="canvas-toolbar-btn canvas-toolbar-btn--text" onClick={() => setShowTemplates(true)} title="Templates">
                <Layers size={13} />
                <span>Templates</span>
            </button>
            <div className="canvas-toolbar-zoom">
                {Math.round(zoom * 100)}%
            </div>
        </div>
    );
}
