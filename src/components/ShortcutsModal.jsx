import { useFlowStore } from '../store/useFlowStore';
import { X } from 'lucide-react';

const SHORTCUTS = [
    { keys: ['Ctrl', 'Z'], desc: 'Undo last action' },
    { keys: ['Ctrl', 'Y'], desc: 'Redo' },
    { keys: ['Ctrl', 'S'], desc: 'Save flow' },
    { keys: ['Ctrl', 'A'], desc: 'Select all nodes' },
    { keys: ['Ctrl', 'C'], desc: 'Copy selected node' },
    { keys: ['Ctrl', 'V'], desc: 'Paste node' },
    { keys: ['Delete', '/ Backspace'], desc: 'Delete selected' },
    { keys: ['Ctrl', 'Shift', 'F'], desc: 'Fit view' },
    { keys: ['Scroll'], desc: 'Zoom in / out' },
    { keys: ['Space + Drag'], desc: 'Pan canvas' },
    { keys: ['Shift + Click'], desc: 'Multi-select nodes' },
    { keys: ['Esc'], desc: 'Deselect / close panel' },
    { keys: ['Double-click', 'Node'], desc: 'Open properties' },
    { keys: ['Drag', 'from Sidebar'], desc: 'Add node to canvas' },
];

export default function ShortcutsModal() {
    const { setShowShortcuts } = useFlowStore();

    return (
        <div className="modal-overlay shortcuts-modal" onClick={() => setShowShortcuts(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">⌨️ Keyboard Shortcuts</h2>
                    <button className="modal-close" onClick={() => setShowShortcuts(false)}><X size={14} /></button>
                </div>

                <div className="shortcut-grid">
                    {SHORTCUTS.map((s, i) => (
                        <>
                            <div key={`k-${i}`} className="shortcut-key">
                                {s.keys.map((k, j) => (
                                    <span key={j}>
                                        {j > 0 && <span style={{ fontSize: 10, color: 'var(--text-muted)', margin: '0 2px' }}>+</span>}
                                        <span className="kbd">{k}</span>
                                    </span>
                                ))}
                            </div>
                            <div key={`d-${i}`} className="shortcut-desc">{s.desc}</div>
                        </>
                    ))}
                </div>
            </div>
        </div>
    );
}
