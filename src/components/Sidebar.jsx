import { useState } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import {
    Zap, GitBranch, Play, Globe, Shuffle, Mail, Clock,
    Code2, Brain, Database, Send, ArrowRight,
    Search, ChevronDown, ChevronRight, GripHorizontal, X
} from 'lucide-react';

const SECTIONS = [
    {
        id: 'triggers',
        title: 'Triggers',
        nodes: [
            { type: 'trigger', label: 'Webhook', desc: 'HTTP endpoint trigger', icon: <Zap size={15} />, color: '#7c3aed', bg: 'rgba(124,58,237,0.15)' },
        ],
    },
    {
        id: 'logic',
        title: 'Logic & Control',
        nodes: [
            { type: 'condition', label: 'Condition', desc: 'Branch on true/false', icon: <GitBranch size={15} />, color: '#d97706', bg: 'rgba(217,119,6,0.15)' },
            { type: 'delay', label: 'Delay', desc: 'Wait before continue', icon: <Clock size={15} />, color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
        ],
    },
    {
        id: 'actions',
        title: 'Actions',
        nodes: [
            { type: 'action', label: 'Action', desc: 'Run a service action', icon: <Play size={15} />, color: '#0891b2', bg: 'rgba(8,145,178,0.15)' },
            { type: 'api', label: 'API Request', desc: 'HTTP call to an API', icon: <Globe size={15} />, color: '#ea580c', bg: 'rgba(234,88,12,0.15)' },
            { type: 'webhook', label: 'Outbound Webhook', desc: 'POST to a webhook URL', icon: <Send size={15} />, color: '#9333ea', bg: 'rgba(147,51,234,0.15)' },
            { type: 'email', label: 'Send Email', desc: 'Email notification', icon: <Mail size={15} />, color: '#0284c7', bg: 'rgba(2,132,199,0.15)' },
            { type: 'database', label: 'Database', desc: 'Query a database', icon: <Database size={15} />, color: '#16a34a', bg: 'rgba(22,163,74,0.15)' },
        ],
    },
    {
        id: 'data',
        title: 'Data & AI',
        nodes: [
            { type: 'transform', label: 'Transform', desc: 'Map & reshape data', icon: <Shuffle size={15} />, color: '#059669', bg: 'rgba(5,150,105,0.15)' },
            { type: 'code', label: 'Run Code', desc: 'Execute JavaScript', icon: <Code2 size={15} />, color: '#0f766e', bg: 'rgba(15,118,110,0.15)' },
            { type: 'ai', label: 'AI Prompt', desc: 'LLM inference node', icon: <Brain size={15} />, color: '#7c3aed', bg: 'rgba(124,58,237,0.15)' },
        ],
    },
    {
        id: 'outputs',
        title: 'Outputs',
        nodes: [
            { type: 'output', label: 'Output', desc: 'Return flow result', icon: <ArrowRight size={15} />, color: '#dc2626', bg: 'rgba(220,38,38,0.15)' },
        ],
    },
];

// exposed so App can toggle it
export let toggleSidebar = () => { };

export default function Sidebar() {
    const [search, setSearch] = useState('');
    const [collapsed, setCollapsed] = useState({});
    const [isOpen, setIsOpen] = useState(false);

    // expose toggler to App via module-level ref
    toggleSidebar = () => setIsOpen(v => !v);

    const toggleSection = (id) => setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));

    const filteredSections = SECTIONS.map(section => ({
        ...section,
        nodes: section.nodes.filter(
            n =>
                n.label.toLowerCase().includes(search.toLowerCase()) ||
                n.desc.toLowerCase().includes(search.toLowerCase())
        ),
    })).filter(s => s.nodes.length > 0);

    const onDragStart = (e, type) => {
        e.dataTransfer.setData('application/reactflow', type);
        e.dataTransfer.effectAllowed = 'move';
        setIsOpen(false); // close drawer after drag starts on mobile
    };

    const handleNodeTap = (type) => {
        // On mobile, tapping a node adds it at a default position
        const isMobile = window.innerWidth <= 768;
        if (isMobile) {
            const rf = window.__rfInstance;
            const pos = rf
                ? rf.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
                : { x: 300, y: 200 };
            useFlowStore.getState().addNode(type, pos);
            useFlowStore.getState().pushHistory();
            setIsOpen(false);
        }
    };

    return (
        <>
            {/* Backdrop (mobile only) */}
            <div
                className={`sidebar-backdrop ${isOpen ? 'show' : ''}`}
                onClick={() => setIsOpen(false)}
            />

            <div className={`sidebar ${isOpen ? 'open' : ''}`}>
                {/* Mobile drawer header */}
                <div style={{
                    display: 'none',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderBottom: '1px solid var(--border-subtle)',
                    flexShrink: 0,
                }}
                    className="sidebar-drawer-header"
                >
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Add Node</span>
                    <button
                        onClick={() => setIsOpen(false)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Search */}
                <div className="sidebar-search">
                    <div className="sidebar-search-input">
                        <Search size={13} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder="Search nodes…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Node sections */}
                <div className="sidebar-content">
                    {filteredSections.map(section => (
                        <div key={section.id} className="sidebar-section">
                            <div className="sidebar-section-header" onClick={() => toggleSection(section.id)}>
                                <span className="sidebar-section-title">{section.title}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span className="sidebar-section-count">{section.nodes.length}</span>
                                    {collapsed[section.id]
                                        ? <ChevronRight size={11} color="var(--text-muted)" />
                                        : <ChevronDown size={11} color="var(--text-muted)" />}
                                </div>
                            </div>

                            {!collapsed[section.id] && (
                                <div className="sidebar-section-nodes">
                                    {section.nodes.map(node => (
                                        <div
                                            key={node.type}
                                            className="node-palette-item"
                                            draggable
                                            onDragStart={e => onDragStart(e, node.type)}
                                            onClick={() => handleNodeTap(node.type)}
                                            title={`${node.label} – ${node.desc}`}
                                        >
                                            <div className="node-palette-icon" style={{ background: node.bg, color: node.color }}>
                                                {node.icon}
                                            </div>
                                            <div className="node-palette-info">
                                                <div className="node-palette-name">{node.label}</div>
                                                <div className="node-palette-desc">{node.desc}</div>
                                            </div>
                                            <div className="node-palette-drag-hint">
                                                <GripHorizontal size={12} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {filteredSections.length === 0 && (
                        <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                            No nodes match "{search}"
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
