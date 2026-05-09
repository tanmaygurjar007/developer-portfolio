// Knowledge graph system - lightweight interactive node relationship visualization

import { loadData } from '../utils/content.js';

const PROJECTS_DATA_PATH = './data/projects.json';
const NOTES_DATA_PATH = './data/notes.json';

let graphData = null;
let canvas = null;
let ctx = null;
let nodes = [];
let hoveredNode = null;

/**
 * Initialize knowledge graph
 */
export async function initKnowledgeGraph() {
    const graphContainer = document.querySelector('[data-knowledge-graph]');
    if (!graphContainer) return;

    // Load data
    const [projects, notes] = await Promise.all([
        loadData(PROJECTS_DATA_PATH, { cache: true }),
        loadData(NOTES_DATA_PATH, { cache: true }),
    ]);

    graphData = { projects: projects || [], notes: notes || [] };

    // Create canvas
    createGraphCanvas(graphContainer);
    
    // Build graph
    buildGraph();
    
    // Start animation loop
    animateGraph();
}

/**
 * Create canvas for graph rendering
 */
function createGraphCanvas(container) {
    canvas = document.createElement('canvas');
    canvas.className = 'knowledge-graph-canvas';
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight || 400;

    ctx = canvas.getContext('2d');
    container.appendChild(canvas);

    // Handle responsive resizing
    window.addEventListener('resize', () => {
        if (canvas.parentElement === container) {
            canvas.width = container.offsetWidth;
            canvas.height = container.offsetHeight || 400;
        }
    });

    // Add interaction
    canvas.addEventListener('mousemove', handleCanvasMouseMove);
    canvas.addEventListener('mouseleave', handleCanvasMouseLeave);
    canvas.addEventListener('click', handleCanvasClick);
}

/**
 * Build graph nodes and connections
 */
function buildGraph() {
    if (!graphData) return;

    nodes = [];
    const nodeMap = new Map();

    // Create project nodes
    graphData.projects?.forEach((project, index) => {
        const angle = (index / (graphData.projects.length || 1)) * Math.PI * 2;
        const radius = 120;
        
        const node = {
            id: `project-${project.id}`,
            label: project.title,
            type: 'project',
            x: canvas.width / 2 + Math.cos(angle) * radius,
            y: canvas.height / 2 + Math.sin(angle) * radius,
            targetX: canvas.width / 2 + Math.cos(angle) * radius,
            targetY: canvas.height / 2 + Math.sin(angle) * radius,
            vx: 0,
            vy: 0,
            radius: 6,
            data: project,
        };
        
        nodes.push(node);
        nodeMap.set(node.id, node);
    });

    // Create note nodes
    const noteCount = graphData.notes?.length || 0;
    graphData.notes?.forEach((note, index) => {
        const angle = ((index + (graphData.projects?.length || 0)) / (nodes.length || 1)) * Math.PI * 2;
        const radius = 140;
        
        const node = {
            id: `note-${note.id}`,
            label: note.title,
            type: 'note',
            x: canvas.width / 2 + Math.cos(angle) * radius,
            y: canvas.height / 2 + Math.sin(angle) * radius,
            targetX: canvas.width / 2 + Math.cos(angle) * radius,
            targetY: canvas.height / 2 + Math.sin(angle) * radius,
            vx: 0,
            vy: 0,
            radius: 5,
            data: note,
        };
        
        nodes.push(node);
        nodeMap.set(node.id, node);
    });
}

/**
 * Animate graph rendering loop
 */
function animateGraph() {
    if (!ctx || !canvas) return;

    // Clear canvas
    ctx.fillStyle = 'transparent';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply physics simulation
    simulatePhysics();

    // Draw connections
    drawConnections();

    // Draw nodes
    drawNodes();

    // Continue animation
    requestAnimationFrame(animateGraph);
}

/**
 * Simple physics simulation for node positioning
 */
function simulatePhysics() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const friction = 0.95;
    const attraction = 0.02;

    nodes.forEach((node) => {
        // Spring force towards target
        const dx = node.targetX - node.x;
        const dy = node.targetY - node.y;

        node.vx += dx * attraction;
        node.vy += dy * attraction;

        // Apply friction
        node.vx *= friction;
        node.vy *= friction;

        // Update position
        node.x += node.vx;
        node.y += node.vy;
    });

    // Repel nodes from each other (optional, lighter implementation)
    const repulsion = 0.5;
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const nodeA = nodes[i];
            const nodeB = nodes[j];
            
            const dx = nodeB.x - nodeA.x;
            const dy = nodeB.y - nodeA.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            if (dist < 100) {
                const force = repulsion / dist;
                nodeA.vx -= (dx / dist) * force;
                nodeA.vy -= (dy / dist) * force;
                nodeB.vx += (dx / dist) * force;
                nodeB.vy += (dy / dist) * force;
            }
        }
    }
}

/**
 * Draw connections between related nodes
 */
function drawConnections() {
    if (!ctx) return;

    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-accent-subtle').trim();
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.3;

    // Draw lines between all nodes (simplified)
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const nodeA = nodes[i];
            const nodeB = nodes[j];

            // Only draw connections between nearby nodes
            const dx = nodeB.x - nodeA.x;
            const dy = nodeB.y - nodeA.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 200) {
                ctx.beginPath();
                ctx.moveTo(nodeA.x, nodeA.y);
                ctx.lineTo(nodeB.x, nodeB.y);
                ctx.stroke();
            }
        }
    }

    ctx.globalAlpha = 1;
}

/**
 * Draw all nodes
 */
function drawNodes() {
    if (!ctx) return;

    nodes.forEach((node) => {
        const isHovered = hoveredNode === node;

        // Draw node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + (isHovered ? 3 : 0), 0, Math.PI * 2);

        if (node.type === 'project') {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
        } else {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-secondary').trim();
        }

        ctx.fill();

        // Draw highlight on hover
        if (isHovered) {
            ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw label for hovered node
        if (isHovered) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim();
            ctx.font = '12px system-ui, -apple-system, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(node.label, node.x, node.y - 15);
        }
    });
}

/**
 * Handle canvas mouse move
 */
function handleCanvasMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Find hovered node
    hoveredNode = null;
    nodes.forEach((node) => {
        const dx = node.x - x;
        const dy = node.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < node.radius + 5) {
            hoveredNode = node;
        }
    });

    // Update cursor
    canvas.style.cursor = hoveredNode ? 'pointer' : 'default';
}

/**
 * Handle canvas mouse leave
 */
function handleCanvasMouseLeave() {
    hoveredNode = null;
    canvas.style.cursor = 'default';
}

/**
 * Handle canvas click
 */
function handleCanvasClick(event) {
    if (hoveredNode) {
        // In a real app, this would navigate or expand the item
        console.log('Clicked node:', hoveredNode);
    }
}

/**
 * Get graph statistics
 */
export function getGraphStats() {
    return {
        totalNodes: nodes.length,
        projectNodes: nodes.filter((n) => n.type === 'project').length,
        noteNodes: nodes.filter((n) => n.type === 'note').length,
    };
}
