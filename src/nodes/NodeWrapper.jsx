import { Handle, Position } from '@xyflow/react';
import { useFlowStore } from '../store/useFlowStore';
import { Edit2, Copy, Trash2, GripVertical } from 'lucide-react';

// ─── Reusable node wrapper ─────────────────────────────────────────────────────
export function NodeWrapper({ id, data, colorClass, icon, children, hasTarget = true, hasSingleSource = true, extraHandles = [] }) {
    const { selectNode, deleteNode, duplicateNode, nodes } = useFlowStore();
    const node = nodes.find(n => n.id === id);

    const statusColors = {
        idle: 'idle',
        running: 'running',
        success: 'success',
        error: 'error',
    };

    const handleEdit = (e) => {
        e.stopPropagation();
        if (node) selectNode(node);
    };

    return (
        <div className={`flow-node ${colorClass || ''}`}>
            {hasTarget && (
                <Handle type="target" position={Position.Left} id="input" />
            )}

            <div className="flow-node-header" onDoubleClick={handleEdit}>
                <div className="flow-node-icon" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    {icon}
                </div>
                <div className="flow-node-title">
                    <div className="flow-node-name">{data.label}</div>
                    <div className="flow-node-type">{data.nodeType}</div>
                </div>
                <div className="flow-node-actions">
                    <button className="flow-node-action-btn" onClick={handleEdit} title="Edit">
                        <Edit2 size={11} />
                    </button>
                    <button className="flow-node-action-btn" onClick={(e) => { e.stopPropagation(); duplicateNode(id); }} title="Duplicate">
                        <Copy size={11} />
                    </button>
                    <button className="flow-node-action-btn danger" onClick={(e) => { e.stopPropagation(); deleteNode(id); }} title="Delete">
                        <Trash2 size={11} />
                    </button>
                </div>
            </div>

            <div className="flow-node-body">
                {children}
            </div>

            <div className="flow-node-footer">
                <div className="flow-node-status">
                    <div className={`flow-node-status-dot ${statusColors[data.status] || 'idle'}`} />
                    <span>{data.status || 'idle'}</span>
                </div>
                {!data.enabled && (
                    <div className="node-badge" style={{ background: 'rgba(100,100,100,0.15)', color: '#64748b', fontSize: 9 }}>
                        DISABLED
                    </div>
                )}
            </div>

            {hasSingleSource && (
                <Handle type="source" position={Position.Right} id="output" />
            )}

            {extraHandles.map((h) => (
                <Handle
                    key={h.id}
                    type={h.type}
                    position={h.position}
                    id={h.id}
                    style={h.style}
                />
            ))}
        </div>
    );
}
