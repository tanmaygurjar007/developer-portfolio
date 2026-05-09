// Dynamic project rendering system

import { loadData, filterByQuery, sortByField, getUniqueValues, truncate } from '../../utils/content.js';

const PROJECTS_DATA_PATH = './data/projects.json';
let cachedProjects = null;
let cachedTags = null;

/**
 * Initialize projects rendering and features
 */
export async function initProjectCards() {
    const projectsSection = document.querySelector('[data-projects]');
    if (!projectsSection) return;

    // Load projects data
    cachedProjects = await loadData(PROJECTS_DATA_PATH, { cache: true });
    if (!cachedProjects || !cachedProjects.length) return;

    // Extract unique tags
    cachedTags = getUniqueValues(cachedProjects, 'tags');

    // Initialize UI
    initProjectFilters(projectsSection);
    renderProjects(cachedProjects, projectsSection);
    initProjectInteractions(projectsSection);

    projectsSection.dataset.ready = 'true';
}

/**
 * Create and initialize filter UI
 */
function initProjectFilters(container) {
    const filterContainer = container.querySelector('[data-project-filters]');
    if (!filterContainer || !cachedTags || !cachedTags.length) return;

    // Create "All" filter button
    const allBtn = document.createElement('button');
    allBtn.className = 'project-filter-btn active';
    allBtn.dataset.filter = 'all';
    allBtn.textContent = 'All Projects';
    filterContainer.appendChild(allBtn);

    // Create individual tag filter buttons
    cachedTags.forEach((tag) => {
        const btn = document.createElement('button');
        btn.className = 'project-filter-btn';
        btn.dataset.filter = tag;
        btn.textContent = tag;
        filterContainer.appendChild(btn);
    });

    // Add filter event handlers
    filterContainer.addEventListener('click', handleFilterClick);
}

/**
 * Handle filter button clicks
 */
function handleFilterClick(event) {
    const btn = event.target.closest('[data-filter]');
    if (!btn) return;

    const filterValue = btn.dataset.filter;
    const container = btn.closest('[data-projects]');
    if (!container) return;

    // Update active state
    container.querySelectorAll('[data-filter]').forEach((b) => {
        b.classList.toggle('active', b === btn);
    });

    // Filter and render projects
    let filtered = cachedProjects;
    if (filterValue !== 'all') {
        filtered = cachedProjects.filter((p) => p.tags.includes(filterValue));
    }

    renderProjects(filtered, container);
    initProjectInteractions(container);
}

/**
 * Render projects to DOM
 */
function renderProjects(projects, container) {
    const grid = container.querySelector('[data-projects-grid]');
    if (!grid) return;

    grid.innerHTML = '';

    projects.forEach((project, index) => {
        const card = createProjectCard(project, index);
        grid.appendChild(card);
    });

    // Trigger animations
    requestAnimationFrame(() => {
        grid.querySelectorAll('.project-card').forEach((card, i) => {
            card.style.setProperty('--stagger-index', i);
            card.classList.add('animate-in');
        });
    });
}

/**
 * Create a project card DOM element
 */
function createProjectCard(project, index) {
    const card = document.createElement('article');
    card.className = 'card project-card';
    card.dataset.projectId = project.id;
    card.dataset.staggerItem = '';
    card.dataset.hoverLift = '';
    
    const tagsHtml = project.tags
        ? project.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')
        : '';

    card.innerHTML = `
        <div class="project-header">
            ${project.year ? `<span class="project-year">${project.year}</span>` : ''}
            ${project.status ? `<span class="project-status">${escapeHtml(project.status)}</span>` : ''}
        </div>
        <h2 class="project-title">${escapeHtml(project.title)}</h2>
        <p class="project-description">${escapeHtml(truncate(project.description, 150))}</p>
        ${tagsHtml ? `<div class="card-meta">${tagsHtml}</div>` : ''}
        ${project.url ? `<a href="${escapeHtml(project.url)}" class="project-link" aria-label="View ${escapeHtml(project.title)}">View Project →</a>` : ''}
    `;

    return card;
}

/**
 * Initialize project card interactions
 */
function initProjectInteractions(container) {
    container.querySelectorAll('.project-card').forEach((card) => {
        card.addEventListener('mouseenter', handleCardHover);
        card.addEventListener('mouseleave', handleCardLeave);
        card.addEventListener('focus', handleCardHover, true);
        card.addEventListener('blur', handleCardLeave, true);
    });
}

/**
 * Handle card hover effect
 */
function handleCardHover(event) {
    const card = event.currentTarget;
    card.classList.add('hovered');
}

/**
 * Handle card hover end
 */
function handleCardLeave(event) {
    const card = event.currentTarget;
    card.classList.remove('hovered');
}

/**
 * Get projects by category/tag
 */
export function getProjectsByTag(tag) {
    if (!cachedProjects) return [];
    if (tag === 'all') return cachedProjects;
    return cachedProjects.filter((p) => p.tags.includes(tag));
}

/**
 * Get project by ID
 */
export function getProjectById(id) {
    if (!cachedProjects) return null;
    return cachedProjects.find((p) => p.id === id);
}

/**
 * Search projects
 */
export function searchProjects(query) {
    if (!cachedProjects || !query) return cachedProjects;
    return filterByQuery(cachedProjects, query, ['title', 'description', 'tags']);
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
