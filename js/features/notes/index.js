// Dynamic notes rendering system

import { loadData, filterByQuery, getUniqueValues, truncate, formatDate, sortByField } from '../../utils/content.js';

const NOTES_DATA_PATH = './data/notes.json';
let cachedNotes = null;
let cachedCategories = null;

/**
 * Initialize notes rendering and features
 */
export async function initNotesList() {
    const notesSection = document.querySelector('[data-notes]');
    if (!notesSection) return;

    // Load notes data
    cachedNotes = await loadData(NOTES_DATA_PATH, { cache: true });
    if (!cachedNotes || !cachedNotes.length) return;

    // Sort by date descending
    cachedNotes = sortByField(cachedNotes, 'date', 'desc');

    // Extract unique categories/tags
    cachedCategories = getUniqueValues(cachedNotes, 'tags');

    // Initialize UI
    initNoteFilters(notesSection);
    renderNotes(cachedNotes, notesSection);
    initNoteInteractions(notesSection);

    notesSection.dataset.ready = 'true';
}

/**
 * Create and initialize category filter UI
 */
function initNoteFilters(container) {
    const filterContainer = container.querySelector('[data-note-filters]');
    if (!filterContainer || !cachedCategories || !cachedCategories.length) return;

    // Create "All" filter button
    const allBtn = document.createElement('button');
    allBtn.className = 'note-filter-btn active';
    allBtn.dataset.filter = 'all';
    allBtn.textContent = 'All Notes';
    filterContainer.appendChild(allBtn);

    // Create individual tag filter buttons
    cachedCategories.forEach((tag) => {
        const btn = document.createElement('button');
        btn.className = 'note-filter-btn';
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
    const container = btn.closest('[data-notes]');
    if (!container) return;

    // Update active state
    container.querySelectorAll('[data-filter]').forEach((b) => {
        b.classList.toggle('active', b === btn);
    });

    // Filter and render notes
    let filtered = cachedNotes;
    if (filterValue !== 'all') {
        filtered = cachedNotes.filter((n) => n.tags.includes(filterValue));
    }

    renderNotes(filtered, container);
    initNoteInteractions(container);
}

/**
 * Render notes to DOM
 */
function renderNotes(notes, container) {
    const grid = container.querySelector('[data-notes-grid]');
    if (!grid) return;

    grid.innerHTML = '';

    notes.forEach((note, index) => {
        const card = createNoteCard(note, index);
        grid.appendChild(card);
    });

    // Trigger animations
    requestAnimationFrame(() => {
        grid.querySelectorAll('.note-card').forEach((card, i) => {
            card.style.setProperty('--stagger-index', i);
            card.classList.add('animate-in');
        });
    });
}

/**
 * Create a note card DOM element
 */
function createNoteCard(note, index) {
    const card = document.createElement('article');
    card.className = 'card note-card';
    card.dataset.noteId = note.id;
    card.dataset.staggerItem = '';
    card.dataset.hoverLift = '';
    
    const tagsHtml = note.tags
        ? note.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')
        : '';

    const formattedDate = note.date ? formatDate(note.date, 'short') : '';

    card.innerHTML = `
        <div class="note-header">
            ${formattedDate ? `<time class="note-date" datetime="${note.date}">${formattedDate}</time>` : ''}
        </div>
        <h2 class="note-title">${escapeHtml(note.title)}</h2>
        <p class="note-summary">${escapeHtml(truncate(note.summary || note.content, 120))}</p>
        ${tagsHtml ? `<div class="card-meta">${tagsHtml}</div>` : ''}
        <button class="note-expand-btn" aria-label="Expand note" aria-expanded="false" data-note-toggle>
            Read More
            <span class="expand-icon">→</span>
        </button>
    `;

    return card;
}

/**
 * Initialize note card interactions
 */
function initNoteInteractions(container) {
    container.querySelectorAll('.note-card').forEach((card) => {
        // Hover interactions
        card.addEventListener('mouseenter', handleCardHover);
        card.addEventListener('mouseleave', handleCardLeave);

        // Expand/collapse interactions
        const expandBtn = card.querySelector('[data-note-toggle]');
        if (expandBtn) {
            expandBtn.addEventListener('click', handleNoteExpand);
        }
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
 * Handle note expansion
 */
function handleNoteExpand(event) {
    event.preventDefault();
    const card = event.currentTarget.closest('.note-card');
    const noteId = card.dataset.noteId;
    const note = getNoteById(noteId);

    if (!note) return;

    const isExpanded = card.classList.contains('expanded');

    if (isExpanded) {
        card.classList.remove('expanded');
        event.currentTarget.setAttribute('aria-expanded', 'false');
        event.currentTarget.textContent = 'Read More';
    } else {
        card.classList.add('expanded');
        event.currentTarget.setAttribute('aria-expanded', 'true');
        
        // Add full content
        let contentDiv = card.querySelector('.note-content');
        if (!contentDiv) {
            contentDiv = document.createElement('div');
            contentDiv.className = 'note-content';
            contentDiv.innerHTML = `<p>${escapeHtml(note.content)}</p>`;
            card.insertBefore(contentDiv, event.currentTarget);
        }

        event.currentTarget.textContent = 'Show Less';
    }
}

/**
 * Get notes by category/tag
 */
export function getNotesByTag(tag) {
    if (!cachedNotes) return [];
    if (tag === 'all') return cachedNotes;
    return cachedNotes.filter((n) => n.tags.includes(tag));
}

/**
 * Get note by ID
 */
export function getNoteById(id) {
    if (!cachedNotes) return null;
    return cachedNotes.find((n) => n.id === String(id) || n.id === parseInt(id, 10));
}

/**
 * Search notes
 */
export function searchNotes(query) {
    if (!cachedNotes || !query) return cachedNotes;
    return filterByQuery(cachedNotes, query, ['title', 'summary', 'content', 'tags']);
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
