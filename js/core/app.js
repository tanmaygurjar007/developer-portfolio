import { initNavbar } from '../components/navbar.js';
import { initHero, animateHeroGradient } from '../components/hero.js';
import { initFooter } from '../components/footer.js';
import { initAnimations } from '../components/animations.js';
import { initTheme } from '../features/theme/index.js';
import { initSearch } from '../features/search/index.js';
import { initProjectCards } from '../features/projects/index.js';
import { initNotesList } from '../features/notes/index.js';
import { initPageTransitions } from '../features/transitions/index.js';
import { initScrollProgress } from '../features/scroll-progress/index.js';
import { initKnowledgeGraph } from '../features/knowledge-graph/index.js';
import { CONFIG } from './config.js';

async function bootstrap() {
    document.documentElement.dataset.app = CONFIG.appName;
    
    // Core systems
    initTheme();
    initNavbar();
    initHero();
    animateHeroGradient();
    initFooter();
    initAnimations();
    
    // New feature systems
    initPageTransitions();
    initScrollProgress();
    initSearch();
    
    // Data-driven rendering
    await Promise.all([
        initProjectCards(),
        initNotesList(),
        initKnowledgeGraph(),
    ]);
    
    console.log(`${CONFIG.appName} initialized`);
}

document.addEventListener('DOMContentLoaded', bootstrap);
