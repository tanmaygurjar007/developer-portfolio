// Animation utilities and microinteraction orchestration

const EASING = {
    ease: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    easeIn: 'cubic-bezier(0.42, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.58, 1)',
    easeInOut: 'cubic-bezier(0.42, 0, 0.58, 1)',
    easeInQuad: 'cubic-bezier(0.11, 0, 0.5, 0)',
    easeOutQuad: 'cubic-bezier(0.5, 1, 0.89, 1)',
    easeInOutQuad: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
    easeInCubic: 'cubic-bezier(0.32, 0, 0.67, 0)',
    easeOutCubic: 'cubic-bezier(0.33, 1, 0.68, 1)',
    easeInOutCubic: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
};

export function initAnimations() {
    animateOnScroll();
    staggerElements();
    smoothHoverTransitions();
}

function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('[data-animate]').forEach((el) => {
        observer.observe(el);
    });
}

function staggerElements() {
    document.querySelectorAll('[data-stagger]').forEach((container) => {
        const items = container.querySelectorAll('[data-stagger-item]');
        const staggerDelay = parseInt(container.dataset.staggerDelay || 100, 10);

        items.forEach((item, index) => {
            item.style.setProperty('--stagger-index', index);
            item.style.setProperty('--stagger-delay', `${index * staggerDelay}ms`);
        });
    });
}

function smoothHoverTransitions() {
    document.querySelectorAll('[data-hover-lift]').forEach((el) => {
        el.style.setProperty('--hover-y', el.dataset.hoverLift || '-8px');
    });
}

export function getEasing(name = 'ease') {
    return EASING[name] || EASING.ease;
}

