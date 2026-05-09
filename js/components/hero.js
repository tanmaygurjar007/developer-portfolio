// Hero component with parallax, glow movement, and animated gradient effects

import { throttle } from '../utils/content.js';

let mouseX = 0;
let mouseY = 0;
let parallaxEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Initialize hero component with advanced interactions
 */
export function initHero() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // Fade in hero items with stagger
    hero.querySelectorAll('[data-hero-item]').forEach((item, index) => {
        item.style.setProperty('--stagger-index', index);
        item.classList.add('fade-in');
    });

    // Initialize parallax and glow effects
    if (parallaxEnabled) {
        initParallax(hero);
        initGlowEffect(hero);
    }

    // Watch for reduced motion preference changes
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        parallaxEnabled = !e.matches;
    });
}

/**
 * Initialize mouse-based parallax effect
 */
function initParallax(hero) {
    document.addEventListener('mousemove', throttle((event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        
        applyParallax(hero);
    }, 30));
}

/**
 * Apply parallax transform to elements
 */
function applyParallax(hero) {
    const parallaxElements = hero.querySelectorAll('[data-parallax]');
    if (!parallaxElements.length) return;

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    parallaxElements.forEach((element) => {
        const depth = parseFloat(element.dataset.parallax) || 0.5;
        
        // Calculate offset from center
        const offsetX = (mouseX - centerX) * depth * 0.05;
        const offsetY = (mouseY - centerY) * depth * 0.05;

        // Apply transform
        element.style.setProperty('--parallax-x', `${offsetX}px`);
        element.style.setProperty('--parallax-y', `${offsetY}px`);
        element.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });
}

/**
 * Initialize soft glow effect that follows cursor
 */
function initGlowEffect(hero) {
    const glowElement = hero.querySelector('[data-glow]');
    if (!glowElement) return;

    document.addEventListener('mousemove', throttle((event) => {
        const x = event.clientX;
        const y = event.clientY;

        glowElement.style.setProperty('--glow-x', `${x}px`);
        glowElement.style.setProperty('--glow-y', `${y}px`);
    }, 30));
}

/**
 * Animate hero gradient background
 */
export function animateHeroGradient() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // This is controlled via CSS animations
    // The gradient is animated through keyframes in hero.css
    hero.classList.add('gradient-animated');
}

/**
 * Get current mouse position (for external use)
 */
export function getMousePosition() {
    return { x: mouseX, y: mouseY };
}

/**
 * Toggle parallax effect
 */
export function toggleParallax(enabled = null) {
    parallaxEnabled = enabled !== null ? enabled : !parallaxEnabled;
    
    if (!parallaxEnabled) {
        // Reset parallax transforms
        document.querySelectorAll('[data-parallax]').forEach((el) => {
            el.style.transform = 'none';
        });
    }

    return parallaxEnabled;
}
