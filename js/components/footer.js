// Footer component logic

export function initFooter() {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    footer.dataset.ready = 'true';
}
