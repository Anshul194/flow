import { useCallback, useRef, useEffect } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import {
    Copy, Clipboard, Trash2, Edit2, ZoomIn, ZoomOut,
    Layers, Move, Play
} from 'lucide-react';

export default function ContextMenu({ menu, setMenu, rfInstance }) {
    const menuRef = useRef(null);
    const {
        deleteNode, duplicateNode, selectNode, nodes, addToast, addNode, clearSelection
    } = useFlowStore();

    useEffect(() => {
        const close = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenu(null);
            }
        };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [setMenu]);

    if (!menu) return null;

    const node = menu.nodeId ? nodes.find((n) => n.id === menu.nodeId) : null;

    const handleAction = (fn) => {
        fn();
        setMenu(null);
    };

    return (
        <div
            ref={menuRef}
            className="context-menu"
            style={{ top: menu.y, left: menu.x }}
        >
            {node ? (
                <>
                    <div className="context-menu-label">Node: {node.data.label}</div>
                    <div className="context-menu-item" onClick={() => handleAction(() => selectNode(node))}>
                        <Edit2 size={13} /> Edit Properties
                    </div>
                    <div className="context-menu-item" onClick={() => handleAction(() => duplicateNode(node.id))}>
                        <Copy size={13} /> Duplicate Node
                    </div>
                    <div className="context-menu-separator" />
                    <div className="context-menu-item danger" onClick={() => handleAction(() => deleteNode(node.id))}>
                        <Trash2 size={13} /> Delete Node
                    </div>
                </>
            ) : (
                <>
                    <div className="context-menu-label">Canvas</div>
                    <div className="context-menu-item" onClick={() => handleAction(() => {
                        const pos = rfInstance?.screenToFlowPosition({ x: menu.x, y: menu.y }) || { x: 200, y: 200 };
                        addNode('trigger', pos);
                    })}>
                        <Play size={13} /> Add Trigger
                    </div>
                    <div className="context-menu-item" onClick={() => handleAction(() => {
                        const pos = rfInstance?.screenToFlowPosition({ x: menu.x, y: menu.y }) || { x: 200, y: 200 };
                        addNode('action', pos);
                    })}>
                        <Layers size={13} /> Add Action
                    </div>
                    <div className="context-menu-separator" />
                    <div className="context-menu-item" onClick={() => handleAction(() => {
                        if (rfInstance) rfInstance.fitView({ padding: 0.15, duration: 400 });
                    })}>
                        <Move size={13} /> Fit View
                    </div>
                    <div className="context-menu-item" onClick={() => handleAction(() => {
                        if (rfInstance) rfInstance.zoomIn({ duration: 300 });
                    })}>
                        <ZoomIn size={13} /> Zoom In
                    </div>
                    <div className="context-menu-item" onClick={() => handleAction(() => {
                        if (rfInstance) rfInstance.zoomOut({ duration: 300 });
                    })}>
                        <ZoomOut size={13} /> Zoom Out
                    </div>
                </>
            )}
        </div>
    );
}
