import { NodeWrapper } from './NodeWrapper';
import { Handle, Position } from '@xyflow/react';
import { Zap, GitBranch, Play, Send, Shuffle, Mail, Clock, Code2, Brain, Database, Globe, ArrowRight } from 'lucide-react';

// ─── Trigger Node ─────────────────────────────────────────────────────────────
export function TriggerNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-trigger" icon={<Zap size={14} color="#a78bfa" />} hasTarget={false}>
            <div className="node-field">
                <div className="node-field-label">Method</div>
                <div className="node-field-value highlight">{data.method || 'POST'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Path</div>
                <div className="node-field-value monospace">{data.path || '/webhook'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Condition Node ────────────────────────────────────────────────────────────
export function ConditionNode({ id, data }) {
    const trueStyle = { bottom: 'auto', top: '35%', right: -6 };
    const falseStyle = { bottom: 'auto', top: '65%', right: -6 };

    return (
        <NodeWrapper
            id={id}
            data={data}
            colorClass="node-color-condition"
            icon={<GitBranch size={14} color="#fbbf24" />}
            hasSingleSource={false}
            extraHandles={[
                { id: 'true', type: 'source', position: Position.Right, style: trueStyle },
                { id: 'false', type: 'source', position: Position.Right, style: falseStyle },
            ]}
        >
            <div className="node-field">
                <div className="node-field-label">Field</div>
                <div className="node-field-value monospace">{data.field || 'data.value'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Condition</div>
                <div className="condition-paths">
                    <div className="condition-path true">
                        <span className="condition-path-label">✓ True</span>
                        <span className="condition-path-value">{data.operator || 'exists'}</span>
                    </div>
                    <div className="condition-path false">
                        <span className="condition-path-label">✗ False</span>
                        <span className="condition-path-value">otherwise</span>
                    </div>
                </div>
            </div>
        </NodeWrapper>
    );
}

// ─── Action Node ───────────────────────────────────────────────────────────────
export function ActionNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-action" icon={<Play size={14} color="#22d3ee" />}>
            <div className="node-field">
                <div className="node-field-label">Service</div>
                <div className="node-field-value">{data.service || 'custom'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Operation</div>
                <div className="node-field-value monospace">{data.operation || 'execute'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── API Node ──────────────────────────────────────────────────────────────────
export function ApiNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-api" icon={<Globe size={14} color="#fb923c" />}>
            <div className="node-field">
                <div className="node-field-label">Method</div>
                <div className="node-field-value highlight">{data.method || 'GET'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">URL</div>
                <div className="node-field-value monospace">{data.url || 'https://api.example.com'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Transform Node ────────────────────────────────────────────────────────────
export function TransformNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-transform" icon={<Shuffle size={14} color="#34d399" />}>
            <div className="node-field">
                <div className="node-field-label">Operation</div>
                <div className="node-field-value">{data.operation || 'map'}</div>
            </div>
            {data.template && (
                <div className="node-field">
                    <div className="node-field-label">Template</div>
                    <div className="node-field-value monospace">{data.template.slice(0, 40)}…</div>
                </div>
            )}
        </NodeWrapper>
    );
}

// ─── Email Node ────────────────────────────────────────────────────────────────
export function EmailNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-email" icon={<Mail size={14} color="#38bdf8" />}>
            <div className="node-field">
                <div className="node-field-label">To</div>
                <div className="node-field-value monospace">{data.to || '{{user.email}}'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Subject</div>
                <div className="node-field-value">{data.subject || '(no subject)'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Delay Node ────────────────────────────────────────────────────────────────
export function DelayNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-delay" icon={<Clock size={14} color="#818cf8" />}>
            <div className="node-field">
                <div className="node-field-label">Wait</div>
                <div className="node-field-value highlight">{data.duration || 60} {data.unit || 'seconds'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Code Node ─────────────────────────────────────────────────────────────────
export function CodeNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-code" icon={<Code2 size={14} color="#2dd4bf" />}>
            <div className="node-field">
                <div className="node-field-label">Language</div>
                <div className="node-field-value">JavaScript</div>
            </div>
            {data.code && (
                <div className="node-field">
                    <div className="node-field-value monospace" style={{ whiteSpace: 'pre', maxHeight: 60, overflow: 'hidden', fontSize: 10 }}>
                        {data.code.split('\n').slice(0, 3).join('\n')}
                    </div>
                </div>
            )}
        </NodeWrapper>
    );
}

// ─── AI Node ───────────────────────────────────────────────────────────────────
export function AiNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-ai" icon={<Brain size={14} color="#c4b5fd" />}>
            <div className="node-field">
                <div className="node-field-label">Model</div>
                <div className="node-field-value highlight">{data.model || 'gpt-4'}</div>
            </div>
            {data.prompt && (
                <div className="node-field">
                    <div className="node-field-label">Prompt</div>
                    <div className="node-field-value">{data.prompt.slice(0, 50) || '(no prompt)'}…</div>
                </div>
            )}
            <div className="node-field">
                <div className="node-field-label">Temperature</div>
                <div className="node-field-value monospace">{data.temperature ?? 0.7}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Database Node ─────────────────────────────────────────────────────────────
export function DatabaseNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-database" icon={<Database size={14} color="#4ade80" />}>
            <div className="node-field">
                <div className="node-field-label">Database</div>
                <div className="node-field-value">{data.database || 'postgres'}</div>
            </div>
            {data.query && (
                <div className="node-field">
                    <div className="node-field-label">Query</div>
                    <div className="node-field-value monospace">{data.query.slice(0, 40)}…</div>
                </div>
            )}
        </NodeWrapper>
    );
}

// ─── Webhook Node ──────────────────────────────────────────────────────────────
export function WebhookNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-webhook" icon={<Send size={14} color="#d946ef" />}>
            <div className="node-field">
                <div className="node-field-label">URL</div>
                <div className="node-field-value monospace">{data.url || 'https://hooks.example.com'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Method</div>
                <div className="node-field-value highlight">{data.method || 'POST'}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Output Node ───────────────────────────────────────────────────────────────
export function OutputNode({ id, data }) {
    return (
        <NodeWrapper id={id} data={data} colorClass="node-color-output" icon={<ArrowRight size={14} color="#f87171" />} hasSingleSource={false}>
            <div className="node-field">
                <div className="node-field-label">Format</div>
                <div className="node-field-value highlight">{data.format || 'json'}</div>
            </div>
            <div className="node-field">
                <div className="node-field-label">Status Code</div>
                <div className="node-field-value monospace">{data.statusCode || 200}</div>
            </div>
        </NodeWrapper>
    );
}

// ─── Node type map (used by ReactFlow) ────────────────────────────────────────
export const nodeTypes = {
    triggerNode: TriggerNode,
    conditionNode: ConditionNode,
    actionNode: ActionNode,
    apiNode: ApiNode,
    transformNode: TransformNode,
    emailNode: EmailNode,
    delayNode: DelayNode,
    codeNode: CodeNode,
    aiNode: AiNode,
    databaseNode: DatabaseNode,
    webhookNode: WebhookNode,
    outputNode: OutputNode,
};
