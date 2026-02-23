import { useFlowStore } from '../store/useFlowStore';
import { X } from 'lucide-react';

const TEMPLATES = [
    {
        id: 'api-pipeline',
        name: 'API Data Pipeline',
        icon: '🔗',
        desc: 'Fetch & transform data from an external API, then store it',
        nodes: [
            { id: 't1', type: 'triggerNode', position: { x: 60, y: 200 }, data: { label: 'Webhook Trigger', nodeType: 'trigger', nodeCategory: 'trigger', method: 'POST', path: '/ingest', enabled: true, status: 'idle' } },
            { id: 'a1', type: 'apiNode', position: { x: 340, y: 200 }, data: { label: 'Fetch Data', nodeType: 'api', nodeCategory: 'api', url: 'https://api.example.com/data', method: 'GET', headers: {}, enabled: true, status: 'idle' } },
            { id: 'tr1', type: 'transformNode', position: { x: 620, y: 200 }, data: { label: 'Transform', nodeType: 'transform', nodeCategory: 'transform', operation: 'map', template: '', enabled: true, status: 'idle' } },
            { id: 'db1', type: 'databaseNode', position: { x: 900, y: 200 }, data: { label: 'Store Results', nodeType: 'database', nodeCategory: 'database', database: 'postgres', query: 'INSERT INTO results VALUES ($1)', enabled: true, status: 'idle' } },
            { id: 'o1', type: 'outputNode', position: { x: 1180, y: 200 }, data: { label: 'Return Response', nodeType: 'output', nodeCategory: 'output', format: 'json', statusCode: 200, enabled: true, status: 'idle' } },
        ],
        edges: [
            { id: 'e1', source: 't1', target: 'a1', animated: true, type: 'smoothstep' },
            { id: 'e2', source: 'a1', target: 'tr1', animated: true, type: 'smoothstep' },
            { id: 'e3', source: 'tr1', target: 'db1', type: 'smoothstep' },
            { id: 'e4', source: 'db1', target: 'o1', type: 'smoothstep' },
        ],
    },
    {
        id: 'ai-email',
        name: 'AI Email Responder',
        icon: '🤖',
        desc: 'Auto-reply emails with an AI-generated response',
        nodes: [
            { id: 't1', type: 'triggerNode', position: { x: 60, y: 200 }, data: { label: 'Email Received', nodeType: 'trigger', nodeCategory: 'trigger', method: 'POST', path: '/email/inbound', enabled: true, status: 'idle' } },
            { id: 'ai1', type: 'aiNode', position: { x: 360, y: 200 }, data: { label: 'AI Response', nodeType: 'ai', nodeCategory: 'ai', model: 'gpt-4', prompt: 'Reply to: {{data.email}}', temperature: 0.7, enabled: true, status: 'idle' } },
            { id: 'em1', type: 'emailNode', position: { x: 660, y: 200 }, data: { label: 'Send Reply', nodeType: 'email', nodeCategory: 'email', to: '{{data.from}}', subject: 'Re: {{data.subject}}', template: 'custom', enabled: true, status: 'idle' } },
        ],
        edges: [
            { id: 'e1', source: 't1', target: 'ai1', animated: true, type: 'smoothstep' },
            { id: 'e2', source: 'ai1', target: 'em1', type: 'smoothstep' },
        ],
    },
    {
        id: 'auth-gate',
        name: 'Auth Gate Flow',
        icon: '🔐',
        desc: 'Validate token and branch on authorization result',
        nodes: [
            { id: 't1', type: 'triggerNode', position: { x: 60, y: 200 }, data: { label: 'Request', nodeType: 'trigger', nodeCategory: 'trigger', method: 'POST', path: '/api/secure', enabled: true, status: 'idle' } },
            { id: 'c1', type: 'conditionNode', position: { x: 360, y: 200 }, data: { label: 'Check Auth', nodeType: 'condition', nodeCategory: 'condition', field: 'headers.authorization', operator: 'exists', enabled: true, status: 'idle' } },
            { id: 'a1', type: 'actionNode', position: { x: 660, y: 100 }, data: { label: 'Process Request', nodeType: 'action', nodeCategory: 'action', service: 'custom', operation: 'process', enabled: true, status: 'idle' } },
            { id: 'a2', type: 'actionNode', position: { x: 660, y: 320 }, data: { label: 'Return 401', nodeType: 'action', nodeCategory: 'action', service: 'http', operation: 'respond', statusCode: 401, enabled: true, status: 'idle' } },
        ],
        edges: [
            { id: 'e1', source: 't1', target: 'c1', animated: true, type: 'smoothstep' },
            { id: 'e2', source: 'c1', sourceHandle: 'true', target: 'a1', type: 'smoothstep', label: 'Authorized' },
            { id: 'e3', source: 'c1', sourceHandle: 'false', target: 'a2', type: 'smoothstep', label: 'Unauthorized' },
        ],
    },
    {
        id: 'data-transform',
        name: 'Code Transform',
        icon: '⚙️',
        desc: 'Execute custom JS to reshape incoming data',
        nodes: [
            { id: 't1', type: 'triggerNode', position: { x: 60, y: 200 }, data: { label: 'Receive Data', nodeType: 'trigger', nodeCategory: 'trigger', method: 'POST', path: '/transform', enabled: true, status: 'idle' } },
            { id: 'cd1', type: 'codeNode', position: { x: 360, y: 200 }, data: { label: 'Custom Logic', nodeType: 'code', nodeCategory: 'code', code: '// Map items\nreturn { items: data.list.map(x => ({ id: x.id })) };', enabled: true, status: 'idle' } },
            { id: 'wh1', type: 'webhookNode', position: { x: 660, y: 200 }, data: { label: 'Forward Result', nodeType: 'webhook', nodeCategory: 'webhook', url: 'https://hooks.example.com', method: 'POST', enabled: true, status: 'idle' } },
        ],
        edges: [
            { id: 'e1', source: 't1', target: 'cd1', animated: true, type: 'smoothstep' },
            { id: 'e2', source: 'cd1', target: 'wh1', type: 'smoothstep' },
        ],
    },
    {
        id: 'scheduler',
        name: 'Delayed Notification',
        icon: '⏰',
        desc: 'Wait, then send a notification via email',
        nodes: [
            { id: 't1', type: 'triggerNode', position: { x: 60, y: 200 }, data: { label: 'Event Received', nodeType: 'trigger', nodeCategory: 'trigger', method: 'POST', path: '/notify', enabled: true, status: 'idle' } },
            { id: 'd1', type: 'delayNode', position: { x: 360, y: 200 }, data: { label: 'Wait 1 Hour', nodeType: 'delay', nodeCategory: 'delay', duration: 60, unit: 'minutes', enabled: true, status: 'idle' } },
            { id: 'em1', type: 'emailNode', position: { x: 660, y: 200 }, data: { label: 'Send Follow-up', nodeType: 'email', nodeCategory: 'email', to: '{{user.email}}', subject: 'Following up…', template: 'default', enabled: true, status: 'idle' } },
        ],
        edges: [
            { id: 'e1', source: 't1', target: 'd1', animated: true, type: 'smoothstep' },
            { id: 'e2', source: 'd1', target: 'em1', type: 'smoothstep' },
        ],
    },
    {
        id: 'empty',
        name: 'Blank Canvas',
        icon: '📄',
        desc: 'Start from scratch with an empty canvas',
        nodes: [],
        edges: [],
    },
];

export default function TemplatesModal() {
    const { setShowTemplates, loadTemplate } = useFlowStore();

    const handleLoad = (template) => {
        loadTemplate(template);
        setShowTemplates(false);
    };

    return (
        <div className="modal-overlay" onClick={() => setShowTemplates(false)}>
            <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">🚀 Flow Templates</h2>
                    <button className="modal-close" onClick={() => setShowTemplates(false)}><X size={14} /></button>
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                    Choose a starting template or start from a blank canvas. Your current flow will be replaced.
                </p>

                <div className="templates-grid">
                    {TEMPLATES.map((t) => (
                        <div
                            key={t.id}
                            className="template-card"
                            onClick={() => handleLoad(t)}
                        >
                            <div className="template-card-icon">{t.icon}</div>
                            <div className="template-card-name">{t.name}</div>
                            <div className="template-card-desc">{t.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
