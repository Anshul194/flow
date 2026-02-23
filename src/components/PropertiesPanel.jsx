import { useState } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import { X, Plus, Trash2 } from 'lucide-react';

// ─── Properties Panel ──────────────────────────────────────────────────────────
export default function PropertiesPanel() {
    const { selectedNode, updateNodeData, deleteNode, setShowProperties } = useFlowStore();

    if (!selectedNode) return null;
    const { data } = selectedNode;

    return (
        <div className="properties-panel">
            <div className="properties-header">
                <div>
                    <div className="properties-title">{data.label}</div>
                    <div className="properties-subtitle">{data.nodeType} node · {selectedNode.id}</div>
                </div>
                <button className="properties-close" onClick={() => setShowProperties(false)}>
                    <X size={14} />
                </button>
            </div>

            <div className="properties-body">
                {/* General */}
                <GeneralSection node={selectedNode} updateNodeData={updateNodeData} />

                {/* Type-specific */}
                {data.nodeType === 'trigger' && <TriggerSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'condition' && <ConditionSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'api' && <ApiSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'action' && <ActionSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'transform' && <TransformSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'email' && <EmailSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'delay' && <DelaySection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'code' && <CodeSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'ai' && <AiSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'database' && <DatabaseSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'webhook' && <WebhookSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}
                {data.nodeType === 'output' && <OutputSection data={data} id={selectedNode.id} updateNodeData={updateNodeData} />}

                {/* Delete button */}
                <button
                    className="prop-btn prop-btn-danger"
                    onClick={() => deleteNode(selectedNode.id)}
                    style={{ marginTop: 4 }}
                >
                    <Trash2 size={13} />
                    Delete Node
                </button>
            </div>
        </div>
    );
}

// ─── Shared field helpers ─────────────────────────────────────────────────────
function Field({ label, children }) {
    return (
        <div className="prop-field">
            <label className="prop-label">{label}</label>
            {children}
        </div>
    );
}

function Toggle({ checked, onChange }) {
    return (
        <div className={`toggle ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
            <div className="toggle-thumb" />
        </div>
    );
}

// ─── General Section ──────────────────────────────────────────────────────────
function GeneralSection({ node, updateNodeData }) {
    const { data } = node;
    return (
        <div className="properties-section">
            <div className="properties-section-header">General</div>
            <div className="properties-section-body">
                <Field label="Node Label">
                    <input
                        className="prop-input"
                        value={data.label}
                        onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
                    />
                </Field>
                <Field label="Description">
                    <input
                        className="prop-input"
                        value={data.description || ''}
                        placeholder="Describe what this node does…"
                        onChange={(e) => updateNodeData(node.id, { description: e.target.value })}
                    />
                </Field>
                <div className="prop-toggle-row">
                    <span className="prop-toggle-label">Enabled</span>
                    <Toggle
                        checked={data.enabled !== false}
                        onChange={(v) => updateNodeData(node.id, { enabled: v })}
                    />
                </div>
            </div>
        </div>
    );
}

// ─── Trigger Section ──────────────────────────────────────────────────────────
function TriggerSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Webhook Configuration</div>
            <div className="properties-section-body">
                <Field label="HTTP Method">
                    <select
                        className="prop-select"
                        value={data.method || 'POST'}
                        onChange={(e) => updateNodeData(id, { method: e.target.value })}
                    >
                        {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
                            <option key={m}>{m}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Path">
                    <input
                        className="prop-input"
                        value={data.path || ''}
                        placeholder="/webhook/path"
                        onChange={(e) => updateNodeData(id, { path: e.target.value })}
                    />
                </Field>
                <div className="prop-toggle-row">
                    <span className="prop-toggle-label">Require Authentication</span>
                    <Toggle
                        checked={data.requireAuth || false}
                        onChange={(v) => updateNodeData(id, { requireAuth: v })}
                    />
                </div>
            </div>
        </div>
    );
}

// ─── Condition Section ────────────────────────────────────────────────────────
function ConditionSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Condition Rule</div>
            <div className="properties-section-body">
                <Field label="Field Path">
                    <input
                        className="prop-input"
                        value={data.field || ''}
                        placeholder="data.value"
                        onChange={(e) => updateNodeData(id, { field: e.target.value })}
                    />
                </Field>
                <Field label="Operator">
                    <select
                        className="prop-select"
                        value={data.operator || 'equals'}
                        onChange={(e) => updateNodeData(id, { operator: e.target.value })}
                    >
                        {['equals', 'not_equals', 'contains', 'not_contains', 'greater_than', 'less_than', 'exists', 'not_exists', 'starts_with', 'ends_with'].map((o) => (
                            <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>
                        ))}
                    </select>
                </Field>
                {!['exists', 'not_exists'].includes(data.operator) && (
                    <Field label="Value">
                        <input
                            className="prop-input"
                            value={data.value || ''}
                            placeholder="Comparison value"
                            onChange={(e) => updateNodeData(id, { value: e.target.value })}
                        />
                    </Field>
                )}
            </div>
        </div>
    );
}

// ─── API Section ──────────────────────────────────────────────────────────────
function ApiSection({ data, id, updateNodeData }) {
    const [headers, setHeaders] = useState(
        Object.entries(data.headers || {}).map(([k, v]) => ({ k, v, id: Math.random() }))
    );

    const updateHeaders = (newHeaders) => {
        setHeaders(newHeaders);
        const obj = {};
        newHeaders.forEach(({ k, v }) => { if (k) obj[k] = v; });
        updateNodeData(id, { headers: obj });
    };

    return (
        <div className="properties-section">
            <div className="properties-section-header">API Configuration</div>
            <div className="properties-section-body">
                <Field label="URL">
                    <input
                        className="prop-input"
                        value={data.url || ''}
                        placeholder="https://api.example.com/endpoint"
                        onChange={(e) => updateNodeData(id, { url: e.target.value })}
                    />
                </Field>
                <Field label="Method">
                    <select
                        className="prop-select"
                        value={data.method || 'GET'}
                        onChange={(e) => updateNodeData(id, { method: e.target.value })}
                    >
                        {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => <option key={m}>{m}</option>)}
                    </select>
                </Field>
                <Field label="Headers">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {headers.map((h, i) => (
                            <div key={h.id} className="prop-kv-row">
                                <input
                                    placeholder="Key"
                                    value={h.k}
                                    onChange={(e) => {
                                        const next = [...headers];
                                        next[i] = { ...h, k: e.target.value };
                                        updateHeaders(next);
                                    }}
                                />
                                <input
                                    placeholder="Value"
                                    value={h.v}
                                    onChange={(e) => {
                                        const next = [...headers];
                                        next[i] = { ...h, v: e.target.value };
                                        updateHeaders(next);
                                    }}
                                />
                                <button
                                    className="prop-kv-remove"
                                    onClick={() => updateHeaders(headers.filter((_, j) => j !== i))}
                                >
                                    <X size={10} />
                                </button>
                            </div>
                        ))}
                        <button
                            className="prop-btn prop-btn-secondary"
                            style={{ fontSize: 12, padding: '6px 10px' }}
                            onClick={() => updateHeaders([...headers, { k: '', v: '', id: Math.random() }])}
                        >
                            <Plus size={12} /> Add Header
                        </button>
                    </div>
                </Field>
                <div className="prop-toggle-row">
                    <span className="prop-toggle-label">Follow Redirects</span>
                    <Toggle
                        checked={data.followRedirects !== false}
                        onChange={(v) => updateNodeData(id, { followRedirects: v })}
                    />
                </div>
                <Field label="Timeout (ms)">
                    <input
                        className="prop-input"
                        type="number"
                        value={data.timeout || 5000}
                        onChange={(e) => updateNodeData(id, { timeout: +e.target.value })}
                    />
                </Field>
            </div>
        </div>
    );
}

// ─── Action Section ───────────────────────────────────────────────────────────
function ActionSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Action Configuration</div>
            <div className="properties-section-body">
                <Field label="Service">
                    <select
                        className="prop-select"
                        value={data.service || 'custom'}
                        onChange={(e) => updateNodeData(id, { service: e.target.value })}
                    >
                        {['custom', 'json', 'http', 'storage', 'queue', 'cache'].map((s) => (
                            <option key={s}>{s}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Operation">
                    <input
                        className="prop-input"
                        value={data.operation || ''}
                        placeholder="e.g. parse, execute, store"
                        onChange={(e) => updateNodeData(id, { operation: e.target.value })}
                    />
                </Field>
                <Field label="Status Code (response)">
                    <input
                        className="prop-input"
                        type="number"
                        value={data.statusCode || 200}
                        onChange={(e) => updateNodeData(id, { statusCode: +e.target.value })}
                    />
                </Field>
            </div>
        </div>
    );
}

// ─── Transform Section ────────────────────────────────────────────────────────
function TransformSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Transform Configuration</div>
            <div className="properties-section-body">
                <Field label="Operation">
                    <select
                        className="prop-select"
                        value={data.operation || 'map'}
                        onChange={(e) => updateNodeData(id, { operation: e.target.value })}
                    >
                        {['map', 'filter', 'reduce', 'flatten', 'pick', 'omit', 'rename', 'merge'].map((o) => (
                            <option key={o}>{o}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Template (JSON mapping)">
                    <textarea
                        className="prop-textarea"
                        value={data.template || ''}
                        placeholder={'{ "id": data.id, "name": data.fullName }'}
                        onChange={(e) => updateNodeData(id, { template: e.target.value })}
                    />
                </Field>
            </div>
        </div>
    );
}

// ─── Email Section ────────────────────────────────────────────────────────────
function EmailSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Email Configuration</div>
            <div className="properties-section-body">
                <Field label="To">
                    <input className="prop-input" value={data.to || ''} placeholder="{{user.email}}" onChange={(e) => updateNodeData(id, { to: e.target.value })} />
                </Field>
                <Field label="CC">
                    <input className="prop-input" value={data.cc || ''} placeholder="cc@example.com" onChange={(e) => updateNodeData(id, { cc: e.target.value })} />
                </Field>
                <Field label="Subject">
                    <input className="prop-input" value={data.subject || ''} placeholder="Email subject…" onChange={(e) => updateNodeData(id, { subject: e.target.value })} />
                </Field>
                <Field label="Template">
                    <select className="prop-select" value={data.template || 'default'} onChange={(e) => updateNodeData(id, { template: e.target.value })}>
                        {['default', 'welcome', 'notification', 'alert', 'custom'].map((t) => <option key={t}>{t}</option>)}
                    </select>
                </Field>
                {data.template === 'custom' && (
                    <Field label="Body (HTML)">
                        <textarea className="prop-textarea" value={data.body || ''} placeholder="<h1>Hello {{name}}</h1>" onChange={(e) => updateNodeData(id, { body: e.target.value })} />
                    </Field>
                )}
            </div>
        </div>
    );
}

// ─── Delay Section ────────────────────────────────────────────────────────────
function DelaySection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Delay Configuration</div>
            <div className="properties-section-body">
                <Field label="Duration">
                    <input
                        className="prop-input"
                        type="number"
                        min={0}
                        value={data.duration ?? 60}
                        onChange={(e) => updateNodeData(id, { duration: +e.target.value })}
                    />
                </Field>
                <Field label="Unit">
                    <select className="prop-select" value={data.unit || 'seconds'} onChange={(e) => updateNodeData(id, { unit: e.target.value })}>
                        {['milliseconds', 'seconds', 'minutes', 'hours', 'days'].map((u) => <option key={u}>{u}</option>)}
                    </select>
                </Field>
            </div>
        </div>
    );
}

// ─── Code Section ─────────────────────────────────────────────────────────────
function CodeSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Code Editor</div>
            <div className="properties-section-body">
                <Field label="JavaScript Code">
                    <textarea
                        className="prop-textarea"
                        style={{ minHeight: 160, fontFamily: 'var(--font-mono)', fontSize: 12 }}
                        value={data.code || ''}
                        placeholder="// Input: { data, env }\n// Return an object\nreturn { result: data };"
                        onChange={(e) => updateNodeData(id, { code: e.target.value })}
                    />
                </Field>
                <div className="prop-toggle-row">
                    <span className="prop-toggle-label">Async execution</span>
                    <Toggle
                        checked={data.async || false}
                        onChange={(v) => updateNodeData(id, { async: v })}
                    />
                </div>
                <Field label="Timeout (ms)">
                    <input className="prop-input" type="number" value={data.timeout || 10000} onChange={(e) => updateNodeData(id, { timeout: +e.target.value })} />
                </Field>
            </div>
        </div>
    );
}

// ─── AI Section ───────────────────────────────────────────────────────────────
function AiSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">AI Configuration</div>
            <div className="properties-section-body">
                <Field label="Model">
                    <select className="prop-select" value={data.model || 'gpt-4'} onChange={(e) => updateNodeData(id, { model: e.target.value })}>
                        {['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'claude-3-opus', 'claude-3-sonnet', 'gemini-pro', 'llama-3'].map((m) => <option key={m}>{m}</option>)}
                    </select>
                </Field>
                <Field label="System Prompt">
                    <textarea
                        className="prop-textarea"
                        value={data.systemPrompt || ''}
                        placeholder="You are a helpful assistant…"
                        onChange={(e) => updateNodeData(id, { systemPrompt: e.target.value })}
                    />
                </Field>
                <Field label="User Prompt">
                    <textarea
                        className="prop-textarea"
                        value={data.prompt || ''}
                        placeholder="Summarize: {{data.text}}"
                        onChange={(e) => updateNodeData(id, { prompt: e.target.value })}
                    />
                </Field>
                <Field label={`Temperature: ${data.temperature ?? 0.7}`}>
                    <input
                        type="range"
                        min={0} max={2} step={0.1}
                        value={data.temperature ?? 0.7}
                        onChange={(e) => updateNodeData(id, { temperature: +e.target.value })}
                        style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                    />
                </Field>
                <Field label="Max Tokens">
                    <input className="prop-input" type="number" value={data.maxTokens || 1024} onChange={(e) => updateNodeData(id, { maxTokens: +e.target.value })} />
                </Field>
            </div>
        </div>
    );
}

// ─── Database Section ─────────────────────────────────────────────────────────
function DatabaseSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Database Configuration</div>
            <div className="properties-section-body">
                <Field label="Database Type">
                    <select className="prop-select" value={data.database || 'postgres'} onChange={(e) => updateNodeData(id, { database: e.target.value })}>
                        {['postgres', 'mysql', 'sqlite', 'mongodb', 'redis', 'dynamodb'].map((d) => <option key={d}>{d}</option>)}
                    </select>
                </Field>
                <Field label="Connection String">
                    <input className="prop-input" type="password" value={data.connectionString || ''} placeholder="postgresql://user:pass@host/db" onChange={(e) => updateNodeData(id, { connectionString: e.target.value })} />
                </Field>
                <Field label="Query">
                    <textarea
                        className="prop-textarea"
                        style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
                        value={data.query || ''}
                        placeholder="SELECT * FROM users WHERE id = {{data.userId}}"
                        onChange={(e) => updateNodeData(id, { query: e.target.value })}
                    />
                </Field>
            </div>
        </div>
    );
}

// ─── Webhook Section ──────────────────────────────────────────────────────────
function WebhookSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Webhook Configuration</div>
            <div className="properties-section-body">
                <Field label="URL">
                    <input className="prop-input" value={data.url || ''} placeholder="https://hooks.example.com/…" onChange={(e) => updateNodeData(id, { url: e.target.value })} />
                </Field>
                <Field label="Method">
                    <select className="prop-select" value={data.method || 'POST'} onChange={(e) => updateNodeData(id, { method: e.target.value })}>
                        {['POST', 'PUT', 'PATCH'].map((m) => <option key={m}>{m}</option>)}
                    </select>
                </Field>
                <Field label="Secret Key">
                    <input className="prop-input" type="password" value={data.secret || ''} placeholder="Webhook signing secret" onChange={(e) => updateNodeData(id, { secret: e.target.value })} />
                </Field>
                <div className="prop-toggle-row">
                    <span className="prop-toggle-label">Retry on failure</span>
                    <Toggle checked={data.retry || false} onChange={(v) => updateNodeData(id, { retry: v })} />
                </div>
            </div>
        </div>
    );
}

// ─── Output Section ───────────────────────────────────────────────────────────
function OutputSection({ data, id, updateNodeData }) {
    return (
        <div className="properties-section">
            <div className="properties-section-header">Output Configuration</div>
            <div className="properties-section-body">
                <Field label="Format">
                    <select className="prop-select" value={data.format || 'json'} onChange={(e) => updateNodeData(id, { format: e.target.value })}>
                        {['json', 'xml', 'csv', 'text', 'binary'].map((f) => <option key={f}>{f}</option>)}
                    </select>
                </Field>
                <Field label="HTTP Status Code">
                    <input className="prop-input" type="number" value={data.statusCode || 200} onChange={(e) => updateNodeData(id, { statusCode: +e.target.value })} />
                </Field>
                <Field label="Response Body Template">
                    <textarea className="prop-textarea" value={data.body || ''} placeholder='{ "success": true, "data": {{result}} }' onChange={(e) => updateNodeData(id, { body: e.target.value })} />
                </Field>
            </div>
        </div>
    );
}
