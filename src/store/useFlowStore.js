import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import { nanoid } from 'nanoid';

// ─── Initial demo flow ────────────────────────────────────────────────────────
const initialNodes = [
    {
        id: 'trigger-1',
        type: 'triggerNode',
        position: { x: 80, y: 200 },
        data: {
            label: 'HTTP Webhook',
            nodeType: 'trigger',
            nodeCategory: 'trigger',
            description: 'Receives incoming HTTP requests',
            method: 'POST',
            path: '/webhook/incoming',
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'condition-1',
        type: 'conditionNode',
        position: { x: 380, y: 150 },
        data: {
            label: 'Check Auth',
            nodeType: 'condition',
            nodeCategory: 'condition',
            description: 'Validates the request token',
            field: 'headers.authorization',
            operator: 'exists',
            value: '',
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'action-1',
        type: 'actionNode',
        position: { x: 680, y: 80 },
        data: {
            label: 'Parse Payload',
            nodeType: 'action',
            nodeCategory: 'action',
            description: 'Parses & validates JSON body',
            service: 'json',
            operation: 'parse',
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'action-2',
        type: 'actionNode',
        position: { x: 680, y: 320 },
        data: {
            label: 'Send 401',
            nodeType: 'action',
            nodeCategory: 'action',
            description: 'Returns unauthorized response',
            service: 'http',
            operation: 'respond',
            statusCode: 401,
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'api-1',
        type: 'apiNode',
        position: { x: 980, y: 80 },
        data: {
            label: 'Fetch User Data',
            nodeType: 'api',
            nodeCategory: 'api',
            description: 'Call external user service',
            url: 'https://api.example.com/users',
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'transform-1',
        type: 'transformNode',
        position: { x: 1280, y: 80 },
        data: {
            label: 'Map Response',
            nodeType: 'transform',
            nodeCategory: 'transform',
            description: 'Transform the API response',
            operation: 'map',
            template: '{ "id": data.user.id, "name": data.user.name }',
            enabled: true,
            status: 'idle',
        },
    },
    {
        id: 'email-1',
        type: 'emailNode',
        position: { x: 1280, y: 280 },
        data: {
            label: 'Send Email',
            nodeType: 'email',
            nodeCategory: 'email',
            description: 'Notify user by email',
            to: '{{user.email}}',
            subject: 'Welcome, {{user.name}}!',
            template: 'welcome',
            enabled: true,
            status: 'idle',
        },
    },
];

const initialEdges = [
    { id: 'e1', source: 'trigger-1', target: 'condition-1', animated: true, type: 'smoothstep' },
    { id: 'e2', source: 'condition-1', sourceHandle: 'true', target: 'action-1', type: 'smoothstep', label: 'Authorized' },
    { id: 'e3', source: 'condition-1', sourceHandle: 'false', target: 'action-2', type: 'smoothstep', label: 'Unauthorized' },
    { id: 'e4', source: 'action-1', target: 'api-1', animated: true, type: 'smoothstep' },
    { id: 'e5', source: 'api-1', target: 'transform-1', animated: true, type: 'smoothstep' },
    { id: 'e6', source: 'transform-1', target: 'email-1', type: 'smoothstep' },
];

// ─── Store ────────────────────────────────────────────────────────────────────
export const useFlowStore = create((set, get) => ({
    // Flow state
    nodes: initialNodes,
    edges: initialEdges,
    flowName: 'My Automation Flow',
    flowDescription: '',
    isSaved: true,
    lastSaved: null,

    // UI state
    selectedNode: null,
    selectedEdge: null,
    showProperties: false,
    showShortcuts: false,
    showTemplates: false,
    showMinimap: true,
    snapToGrid: false,
    showGrid: true,
    isDraggingOver: false,
    executionMode: false,

    // History for undo/redo
    history: [{ nodes: initialNodes, edges: initialEdges }],
    historyIndex: 0,

    // Toasts
    toasts: [],

    // ── Node operations ────────────────────────────────────────────────────────
    onNodesChange: (changes) => {
        set((state) => ({
            nodes: applyNodeChanges(changes, state.nodes),
            isSaved: false,
        }));
    },

    onEdgesChange: (changes) => {
        set((state) => ({
            edges: applyEdgeChanges(changes, state.edges),
            isSaved: false,
        }));
    },

    onConnect: (connection) => {
        const edge = {
            ...connection,
            id: `e-${nanoid(6)}`,
            animated: true,
            type: 'smoothstep',
        };
        set((state) => ({
            edges: addEdge(edge, state.edges),
            isSaved: false,
        }));
        get().pushHistory();
    },

    addNode: (type, position, extraData = {}) => {
        const id = `${type}-${nanoid(6)}`;
        const nodeDefaults = getNodeDefaults(type);
        const newNode = {
            id,
            type: `${type}Node`,
            position,
            data: {
                ...nodeDefaults,
                ...extraData,
                status: 'idle',
                enabled: true,
            },
        };
        set((state) => ({
            nodes: [...state.nodes, newNode],
            isSaved: false,
            selectedNode: newNode,
            showProperties: true,
        }));
        get().pushHistory();
        return newNode;
    },

    duplicateNode: (nodeId) => {
        const { nodes } = get();
        const node = nodes.find((n) => n.id === nodeId);
        if (!node) return;
        const newNode = {
            ...node,
            id: `${node.id}-copy-${nanoid(4)}`,
            position: { x: node.position.x + 40, y: node.position.y + 40 },
            selected: false,
        };
        set((state) => ({
            nodes: [...state.nodes, newNode],
            isSaved: false,
        }));
        get().addToast('Node duplicated', 'success');
    },

    deleteNode: (nodeId) => {
        set((state) => ({
            nodes: state.nodes.filter((n) => n.id !== nodeId),
            edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
            selectedNode: state.selectedNode?.id === nodeId ? null : state.selectedNode,
            showProperties: state.selectedNode?.id === nodeId ? false : state.showProperties,
            isSaved: false,
        }));
        get().pushHistory();
        get().addToast('Node deleted', 'info');
    },

    updateNodeData: (nodeId, data) => {
        set((state) => ({
            nodes: state.nodes.map((n) =>
                n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
            ),
            selectedNode: state.selectedNode?.id === nodeId
                ? { ...state.selectedNode, data: { ...state.selectedNode.data, ...data } }
                : state.selectedNode,
            isSaved: false,
        }));
    },

    setNodeStatus: (nodeId, status) => {
        set((state) => ({
            nodes: state.nodes.map((n) =>
                n.id === nodeId ? { ...n, data: { ...n.data, status } } : n
            ),
        }));
    },

    // ── Selection ──────────────────────────────────────────────────────────────
    selectNode: (node) => {
        set({ selectedNode: node, selectedEdge: null, showProperties: !!node });
    },

    selectEdge: (edge) => {
        set({ selectedEdge: edge, selectedNode: null, showProperties: false });
    },

    clearSelection: () => {
        set({ selectedNode: null, selectedEdge: null });
    },

    // ── History ─────────────────────────────────────────────────────────────────
    pushHistory: () => {
        const { nodes, edges, history, historyIndex } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push({ nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) });
        set({
            history: newHistory.slice(-50), // keep last 50
            historyIndex: Math.min(newHistory.length - 1, 49),
        });
    },

    undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex <= 0) return;
        const prev = history[historyIndex - 1];
        set({
            nodes: prev.nodes,
            edges: prev.edges,
            historyIndex: historyIndex - 1,
            isSaved: false,
        });
        get().addToast('Undone', 'info');
    },

    redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex >= history.length - 1) return;
        const next = history[historyIndex + 1];
        set({
            nodes: next.nodes,
            edges: next.edges,
            historyIndex: historyIndex + 1,
            isSaved: false,
        });
        get().addToast('Redone', 'info');
    },

    // ── Flow operations ─────────────────────────────────────────────────────────
    saveFlow: () => {
        const { nodes, edges, flowName } = get();
        const data = { nodes, edges, flowName, savedAt: new Date().toISOString() };
        localStorage.setItem('flowcraft-flow', JSON.stringify(data));
        set({ isSaved: true, lastSaved: new Date() });
        get().addToast('Flow saved', 'success');
    },

    loadFlow: () => {
        const raw = localStorage.getItem('flowcraft-flow');
        if (!raw) return;
        try {
            const data = JSON.parse(raw);
            set({
                nodes: data.nodes || [],
                edges: data.edges || [],
                flowName: data.flowName || 'Untitled Flow',
                isSaved: true,
            });
            get().addToast('Flow loaded', 'success');
        } catch {
            get().addToast('Failed to load flow', 'error');
        }
    },

    clearCanvas: () => {
        set({ nodes: [], edges: [], isSaved: false, selectedNode: null, showProperties: false });
        get().pushHistory();
        get().addToast('Canvas cleared', 'info');
    },

    loadTemplate: (template) => {
        set({
            nodes: template.nodes,
            edges: template.edges,
            flowName: template.name,
            isSaved: false,
            selectedNode: null,
            showProperties: false,
        });
        get().pushHistory();
        get().addToast(`Template "${template.name}" loaded`, 'success');
    },

    setFlowName: (name) => set({ flowName: name, isSaved: false }),

    // Simulate execution
    runFlow: () => {
        const { nodes, setNodeStatus, addToast } = get();
        addToast('Running flow...', 'info');
        nodes.forEach((node, i) => {
            setTimeout(() => setNodeStatus(node.id, 'running'), i * 400);
            setTimeout(() => {
                setNodeStatus(node.id, Math.random() > 0.1 ? 'success' : 'error');
            }, i * 400 + 600);
        });
        setTimeout(() => addToast('Flow executed successfully!', 'success'), nodes.length * 400 + 800);
    },

    resetStatuses: () => {
        set((state) => ({
            nodes: state.nodes.map((n) => ({ ...n, data: { ...n.data, status: 'idle' } })),
        }));
    },

    // ── UI toggles ─────────────────────────────────────────────────────────────
    setShowProperties: (v) => set({ showProperties: v }),
    setShowShortcuts: (v) => set({ showShortcuts: v }),
    setShowTemplates: (v) => set({ showTemplates: v }),
    setShowMinimap: (v) => set({ showMinimap: v }),
    setSnapToGrid: (v) => set({ snapToGrid: v }),
    setShowGrid: (v) => set({ showGrid: v }),
    setIsDraggingOver: (v) => set({ isDraggingOver: v }),

    // ── Toasts ─────────────────────────────────────────────────────────────────
    addToast: (message, type = 'info') => {
        const id = nanoid();
        set((state) => ({
            toasts: [...state.toasts, { id, message, type }],
        }));
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter((t) => t.id !== id),
            }));
        }, 3000);
    },

    removeToast: (id) => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    },
}));

// ─── Node default data ────────────────────────────────────────────────────────
function getNodeDefaults(type) {
    const defaults = {
        trigger: {
            label: 'Webhook Trigger',
            nodeType: 'trigger',
            nodeCategory: 'trigger',
            description: 'Start flow on HTTP request',
            method: 'POST',
            path: '/webhook/new',
        },
        condition: {
            label: 'Condition',
            nodeType: 'condition',
            nodeCategory: 'condition',
            description: 'Branch based on a condition',
            field: 'data.value',
            operator: 'equals',
            value: '',
        },
        action: {
            label: 'Action',
            nodeType: 'action',
            nodeCategory: 'action',
            description: 'Perform an operation',
            service: 'custom',
            operation: 'execute',
        },
        api: {
            label: 'API Request',
            nodeType: 'api',
            nodeCategory: 'api',
            description: 'Make an HTTP API call',
            url: 'https://api.example.com',
            method: 'GET',
            headers: {},
        },
        transform: {
            label: 'Transform',
            nodeType: 'transform',
            nodeCategory: 'transform',
            description: 'Map and transform data',
            operation: 'map',
            template: '',
        },
        email: {
            label: 'Send Email',
            nodeType: 'email',
            nodeCategory: 'email',
            description: 'Send an email notification',
            to: '',
            subject: '',
            template: 'default',
        },
        delay: {
            label: 'Delay',
            nodeType: 'delay',
            nodeCategory: 'delay',
            description: 'Wait before continuing',
            duration: 60,
            unit: 'seconds',
        },
        code: {
            label: 'Run Code',
            nodeType: 'code',
            nodeCategory: 'code',
            description: 'Execute custom JavaScript',
            code: '// Write your code here\nreturn { result: input };',
        },
        ai: {
            label: 'AI Prompt',
            nodeType: 'ai',
            nodeCategory: 'ai',
            description: 'Process with AI model',
            model: 'gpt-4',
            prompt: '',
            temperature: 0.7,
        },
        database: {
            label: 'Database Query',
            nodeType: 'database',
            nodeCategory: 'database',
            description: 'Query a database',
            query: 'SELECT * FROM table',
            database: 'postgres',
        },
        webhook: {
            label: 'Outbound Webhook',
            nodeType: 'webhook',
            nodeCategory: 'webhook',
            description: 'Send data to a webhook URL',
            url: 'https://hooks.example.com',
            method: 'POST',
        },
        output: {
            label: 'Output',
            nodeType: 'output',
            nodeCategory: 'output',
            description: 'Return data from flow',
            format: 'json',
            statusCode: 200,
        },
    };
    return defaults[type] || { label: 'Node', nodeType: type, nodeCategory: type };
}
