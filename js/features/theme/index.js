// Theme feature module

const THEME_KEY = 'portfolio-theme';

export function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.dataset.theme = savedTheme;
    applyTheme(savedTheme);

    const toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) {
        toggle.addEventListener('click', () => {
            const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            localStorage.setItem(THEME_KEY, nextTheme);
        });
    }
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
}
