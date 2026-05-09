// Scroll progress indicator - lightweight progress bar

/**
 * Initialize scroll progress indicator
 */
export function initScrollProgress() {
    // Create progress bar element
    createProgressBar();
    
    // Track scroll position
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    
    // Initial state
    updateScrollProgress();
}

/**
 * Create progress bar DOM element
 */
function createProgressBar() {
    if (document.querySelector('[data-scroll-progress]')) return;

    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.dataset.scrollProgress = '';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Page scroll progress');
    bar.setAttribute('aria-valuenow', '0');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    
    document.body.appendChild(bar);
}

/**
 * Update scroll progress bar
 */
function updateScrollProgress() {
    const bar = document.querySelector('[data-scroll-progress]');
    if (!bar) return;

    // Calculate scroll percentage
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
    
    // Update progress bar width
    bar.style.setProperty('--progress', `${Math.min(scrolled, 100)}%`);
    bar.setAttribute('aria-valuenow', Math.round(scrolled));
}

/**
 * Reset scroll progress
 */
export function resetScrollProgress() {
    const bar = document.querySelector('[data-scroll-progress]');
    if (bar) {
        bar.style.setProperty('--progress', '0%');
        bar.setAttribute('aria-valuenow', '0');
    }
}
