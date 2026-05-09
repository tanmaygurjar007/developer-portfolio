// Global search system with modal and keyboard shortcuts

import { loadData, filterByQuery, debounce, highlightMatches } from '../../utils/content.js';
import { searchProjects } from '../projects/index.js';
import { searchNotes } from '../notes/index.js';

const PROJECTS_DATA_PATH = './data/projects.json';
const NOTES_DATA_PATH = './data/notes.json';

let searchData = { projects: [], notes: [] };
let isSearchModalOpen = false;
let selectedResultIndex = -1;

/**
 * Initialize global search system
 */
export async function initSearch() {
    // Load all searchable data
    const [projects, notes] = await Promise.all([
        loadData(PROJECTS_DATA_PATH, { cache: true }),
        loadData(NOTES_DATA_PATH, { cache: true }),
    ]);

    searchData = {
        projects: projects || [],
        notes: notes || [],
    };

    // Create search UI
    createSearchUI();
    initSearchKeyboardShortcuts();
    initSearchInput();
}

/**
 * Create search modal UI
 */
function createSearchUI() {
    // Check if search modal already exists
    if (document.querySelector('[data-search-modal]')) return;

    const modal = document.createElement('div');
    modal.className = 'search-modal';
    modal.dataset.searchModal = '';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'search-modal-title');
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML = `
        <div class="search-modal-overlay" data-search-overlay></div>
        <div class="search-modal-content">
            <div class="search-modal-header">
                <div class="search-input-wrapper">
                    <input
                        type="text"
                        class="search-input"
                        data-search-input
                        placeholder="Search projects and notes... (Ctrl+K)"
                        autocomplete="off"
                        spellcheck="false"
                    />
                    <span class="search-icon">⌕</span>
                </div>
                <button class="search-close-btn" data-search-close aria-label="Close search">✕</button>
            </div>
            <div class="search-results" data-search-results role="listbox">
                <div class="search-empty-state" data-search-empty>
                    <p>Start typing to search projects and notes...</p>
                </div>
            </div>
            <div class="search-footer">
                <span class="search-hint">↑↓ Navigate • Enter Select • Esc Close</span>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Set up close handlers
    const overlay = modal.querySelector('[data-search-overlay]');
    const closeBtn = modal.querySelector('[data-search-close]');

    overlay.addEventListener('click', closeSearchModal);
    closeBtn.addEventListener('click', closeSearchModal);
}

/**
 * Initialize search input
 */
function initSearchInput() {
    const searchInput = document.querySelector('[data-search-input]');
    if (!searchInput) return;

    searchInput.addEventListener('input', debounce(handleSearchInput, 200));
    searchInput.addEventListener('keydown', handleSearchKeydown);
}

/**
 * Initialize keyboard shortcuts
 */
function initSearchKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
        // Ctrl+K or Cmd+K to open search
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            openSearchModal();
        }

        // Esc to close search
        if (event.key === 'Escape' && isSearchModalOpen) {
            closeSearchModal();
        }
    });
}

/**
 * Open search modal
 */
function openSearchModal() {
    const modal = document.querySelector('[data-search-modal]');
    if (!modal) return;

    isSearchModalOpen = true;
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('open');

    const searchInput = modal.querySelector('[data-search-input]');
    if (searchInput) {
        searchInput.focus();
        searchInput.value = '';
    }

    selectedResultIndex = -1;
    clearSearchResults();
}

/**
 * Close search modal
 */
function closeSearchModal() {
    const modal = document.querySelector('[data-search-modal]');
    if (!modal) return;

    isSearchModalOpen = false;
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('open');
    selectedResultIndex = -1;
}

/**
 * Handle search input
 */
async function handleSearchInput(event) {
    const query = event.target.value.trim();
    if (!query || query.length < 1) {
        clearSearchResults();
        return;
    }

    // Search projects and notes
    const projectResults = searchData.projects.filter((p) =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())
    );

    const noteResults = searchData.notes.filter((n) =>
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.summary?.toLowerCase().includes(query.toLowerCase()) ||
        n.content.toLowerCase().includes(query.toLowerCase())
    );

    renderSearchResults(projectResults, noteResults, query);
}

/**
 * Handle search keyboard navigation
 */
function handleSearchKeydown(event) {
    const resultsContainer = document.querySelector('[data-search-results]');
    const results = resultsContainer?.querySelectorAll('.search-result-item');

    if (!results || !results.length) return;

    switch (event.key) {
        case 'ArrowDown':
            event.preventDefault();
            selectedResultIndex = Math.min(selectedResultIndex + 1, results.length - 1);
            updateSelectedResult(results);
            break;

        case 'ArrowUp':
            event.preventDefault();
            selectedResultIndex = Math.max(selectedResultIndex - 1, -1);
            updateSelectedResult(results);
            break;

        case 'Enter':
            event.preventDefault();
            if (selectedResultIndex >= 0) {
                results[selectedResultIndex].click();
            }
            break;

        default:
            break;
    }
}

/**
 * Update visually selected result
 */
function updateSelectedResult(results) {
    results.forEach((result, index) => {
        result.classList.toggle('selected', index === selectedResultIndex);
        if (index === selectedResultIndex) {
            result.scrollIntoView({ block: 'nearest' });
        }
    });
}

/**
 * Render search results
 */
function renderSearchResults(projectResults, noteResults, query) {
    const resultsContainer = document.querySelector('[data-search-results]');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = '';

    if (!projectResults.length && !noteResults.length) {
        resultsContainer.innerHTML = '<div class="search-empty-state"><p>No results found for "' + escapeHtml(query) + '"</p></div>';
        return;
    }

    // Render projects
    if (projectResults.length) {
        const projectsSection = document.createElement('div');
        projectsSection.className = 'search-results-section';

        const projectsTitle = document.createElement('h3');
        projectsTitle.className = 'search-results-title';
        projectsTitle.textContent = 'Projects';
        projectsSection.appendChild(projectsTitle);

        projectResults.forEach((project) => {
            const item = createSearchResultItem(project, 'project', query);
            projectsSection.appendChild(item);
        });

        resultsContainer.appendChild(projectsSection);
    }

    // Render notes
    if (noteResults.length) {
        const notesSection = document.createElement('div');
        notesSection.className = 'search-results-section';

        const notesTitle = document.createElement('h3');
        notesTitle.className = 'search-results-title';
        notesTitle.textContent = 'Notes';
        notesSection.appendChild(notesTitle);

        noteResults.forEach((note) => {
            const item = createSearchResultItem(note, 'note', query);
            notesSection.appendChild(item);
        });

        resultsContainer.appendChild(notesSection);
    }

    selectedResultIndex = -1;
}

/**
 * Create individual search result item
 */
function createSearchResultItem(item, type, query) {
    const result = document.createElement('button');
    result.className = 'search-result-item';
    result.dataset.resultType = type;
    result.setAttribute('role', 'option');

    if (type === 'project') {
        result.innerHTML = `
            <div class="search-result-icon">📁</div>
            <div class="search-result-content">
                <div class="search-result-title">${highlightMatches(escapeHtml(item.title), query)}</div>
                <div class="search-result-preview">${highlightMatches(escapeHtml(item.description.substring(0, 60)), query)}...</div>
                <div class="search-result-meta">
                    ${item.tags ? item.tags.map((t) => `<span class="search-tag">${escapeHtml(t)}</span>`).join('') : ''}
                </div>
            </div>
        `;
    } else if (type === 'note') {
        result.innerHTML = `
            <div class="search-result-icon">📝</div>
            <div class="search-result-content">
                <div class="search-result-title">${highlightMatches(escapeHtml(item.title), query)}</div>
                <div class="search-result-preview">${highlightMatches(escapeHtml(item.summary?.substring(0, 60) || item.content.substring(0, 60)), query)}...</div>
                <div class="search-result-meta">
                    ${item.tags ? item.tags.map((t) => `<span class="search-tag">${escapeHtml(t)}</span>`).join('') : ''}
                </div>
            </div>
        `;
    }

    result.addEventListener('click', () => {
        closeSearchModal();
        // In a real app, this would navigate to the full item or expand it
        console.log(`Selected ${type}:`, item);
    });

    return result;
}

/**
 * Clear search results
 */
function clearSearchResults() {
    const resultsContainer = document.querySelector('[data-search-results]');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
        <div class="search-empty-state" data-search-empty>
            <p>Start typing to search projects and notes...</p>
        </div>
    `;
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
