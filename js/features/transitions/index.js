// Page transition system for cinematic fade and blur effects

let isTransitioning = false;

/**
 * Initialize page transition system
 */
export function initPageTransitions() {
    // Intercept internal link clicks for smooth transitions
    document.addEventListener('click', handleLinkClick);
    
    // Add transition layer if it doesn't exist
    createTransitionLayer();
    
    // Fade in on page load
    pageInTransition();
}

/**
 * Create transition overlay layer
 */
function createTransitionLayer() {
    if (document.querySelector('[data-page-transition]')) return;

    const layer = document.createElement('div');
    layer.className = 'page-transition-layer';
    layer.dataset.pageTransition = '';
    layer.setAttribute('aria-hidden', 'true');
    
    document.body.appendChild(layer);
}

/**
 * Handle internal link clicks for transitions
 */
function handleLinkClick(event) {
    const link = event.target.closest('a');
    
    if (!link) return;
    
    // Only intercept internal links
    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
    
    // Prevent default navigation
    event.preventDefault();
    
    // Perform transition
    transitionToPage(href);
}

/**
 * Transition to a new page with animation
 */
async function transitionToPage(url) {
    if (isTransitioning) return;
    
    isTransitioning = true;
    
    try {
        // Fade out current page
        await pageOutTransition();
        
        // Navigate to new page
        window.location.href = url;
    } catch (error) {
        console.error('Page transition error:', error);
        isTransitioning = false;
        window.location.href = url;
    }
}

/**
 * Fade in transition on page load
 */
function pageInTransition() {
    const layer = document.querySelector('[data-page-transition]');
    if (!layer) return;

    layer.classList.remove('active');
    
    // Trigger reflow to ensure CSS transition plays
    void layer.offsetHeight;
}

/**
 * Fade out transition before navigation
 */
function pageOutTransition() {
    return new Promise((resolve) => {
        const layer = document.querySelector('[data-page-transition]');
        if (!layer) {
            resolve();
            return;
        }

        layer.classList.add('active');
        
        // Wait for transition to complete
        const duration = 400; // Match CSS transition duration
        setTimeout(resolve, duration);
    });
}

/**
 * Get page transition progress (0-1)
 */
export function getTransitionProgress() {
    return isTransitioning ? 1 : 0;
}

/**
 * Reset transition state
 */
export function resetTransitionState() {
    isTransitioning = false;
}
