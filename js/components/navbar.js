// Navbar component behavior

export function initNavbar() {
    const header = document.querySelector('.site-header');
    const navToggle = document.querySelector('[data-nav-toggle]');
    const navbar = document.querySelector('[data-navbar]');
    const links = document.querySelectorAll('[data-nav-link]');

    if (!header || !navbar) {
        return;
    }

    const getCurrentPage = () => {
        const path = window.location.pathname.split('/').pop();
        return path === '' ? 'index.html' : path;
    };

    const setActiveLink = () => {
        const currentPage = getCurrentPage();
        links.forEach((link) => {
            if (!link.href) {
                return;
            }

            const href = link.getAttribute('href');
            const targetPage = href.split('/').pop();
            const isActive = targetPage === currentPage || (targetPage === 'index.html' && currentPage === 'index.html');
            if (isActive) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    const updateHeaderState = () => {
        const offset = window.scrollY;
        header.classList.toggle('site-header--stuck', offset > 24);
    };

    const closeMobileMenu = () => {
        header.classList.remove('site-header--open');
        if (navToggle) {
            navToggle.setAttribute('aria-expanded', 'false');
        }
    };

    const toggleMenu = () => {
        const isOpen = header.classList.toggle('site-header--open');
        if (navToggle) {
            navToggle.setAttribute('aria-expanded', String(isOpen));
        }
    };

    if (navToggle) {
        navToggle.addEventListener('click', toggleMenu);
    }

    links.forEach((link) => {
        link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && header.classList.contains('site-header--open')) {
            closeMobileMenu();
            navToggle?.focus();
        }
    });

    window.addEventListener('scroll', updateHeaderState, { passive: true });
    window.addEventListener('resize', () => {
        if (window.innerWidth > 880) {
            closeMobileMenu();
        }
    });

    setActiveLink();
    updateHeaderState();
}
