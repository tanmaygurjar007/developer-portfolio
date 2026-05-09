# Quick Reference Guide - Advanced Features

## 🚀 Getting Started

The portfolio now includes 10 advanced features that work together seamlessly. No configuration needed—everything initializes automatically!

## 🎯 Key Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` or `Cmd+K` | Open global search |
| `↑` `↓` | Navigate search results |
| `Enter` | Select search result |
| `Esc` | Close search |

## 📍 Where to Find Features

### Projects Page (`/pages/projects.html`)
- Dynamically rendered project cards
- Tag-based filtering system
- Hover animations and interactions

### Notes Page (`/pages/notes.html`)
- Dynamically rendered note cards
- Category filtering
- Expandable note previews ("Read More")

### Search
- Press `Ctrl+K` from any page
- Search across all projects and notes
- Real-time results with keyboard navigation

### Home Page (`/index.html`)
- Parallax cursor interactions on hero
- Smooth scroll progress bar
- Page fade transitions

## 💻 For Developers

### Adding New Projects

Edit `data/projects.json`:
```json
{
  "id": 7,
  "title": "My New Project",
  "description": "Project description here...",
  "tags": ["Tag1", "Tag2"],
  "year": 2024,
  "status": "In Progress",
  "url": "#"
}
```

Projects render automatically on the projects page.

### Adding New Notes

Edit `data/notes.json`:
```json
{
  "id": 7,
  "title": "My New Note",
  "summary": "Brief summary",
  "content": "Full note content...",
  "date": "2024-05-09",
  "tags": ["Category1", "Category2"]
}
```

Notes render automatically on the notes page.

### Using Search Utilities

In your JavaScript:
```javascript
import { 
  filterByQuery, 
  sortByField, 
  formatDate, 
  slugify 
} from './js/utils/content.js';

// Search items
const results = filterByQuery(items, 'search term', 
  ['title', 'description']);

// Sort items
const sorted = sortByField(items, 'year', 'desc');

// Format dates
const formatted = formatDate('2024-05-09', 'long');

// Create URL slugs
const slug = slugify('My Great Project');
```

### Accessing Feature Data

```javascript
import { 
  getProjectsByTag, 
  searchProjects 
} from './js/features/projects/index.js';

import { 
  getNotesByTag, 
  searchNotes 
} from './js/features/notes/index.js';

// Get projects by tag
const designProjects = getProjectsByTag('Design');

// Search projects
const results = searchProjects('architecture');

// Get notes by category
const notes = getNotesByTag('CSS');
```

## 🎨 Customizing Styles

### Change Colors
Edit `css/global/variables.css`:
```css
--color-primary: #0066ff;     /* Primary accent */
--color-secondary: #ff6600;   /* Secondary accent */
--color-accent: #00ff88;      /* Highlight color */
```

### Adjust Animation Timing
```css
--transition-base: 200ms;     /* Default timing */
--transition-fast: 100ms;     /* Fast animations */
--ease-smooth: cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

### Modify Filter Button Styles
Edit `css/components/interactions.css`:
```css
.project-filter-btn {
  padding: 8px 16px;          /* Change size */
  border-radius: 6px;         /* Change roundness */
  background: var(--bg-tertiary);
}
```

### Adjust Parallax Intensity

In HTML, use `data-parallax` attribute:
```html
<!-- Subtle parallax (0.1-0.3) -->
<div data-parallax="0.2">Subtle</div>

<!-- Normal parallax (0.4-0.7) -->
<div data-parallax="0.5">Normal</div>

<!-- Strong parallax (0.8-1.0) -->
<div data-parallax="0.9">Intense</div>
```

## 🔧 Troubleshooting

### Projects/Notes not showing?
1. Check `data/projects.json` has correct format
2. Verify JSON syntax (use JSONLint)
3. Check browser console for errors
4. Ensure page has `data-projects` or `data-notes` attribute

### Search not working?
1. Check `Ctrl+K` opens modal
2. Verify data files are loaded
3. Check browser console for errors
4. Ensure search input has `data-search-input` attribute

### Parallax not visible?
1. Check `data-parallax` attribute is set
2. Verify mouse is moving over element
3. Check `prefers-reduced-motion` isn't enabled
4. Verify CSS variables are loaded

### Performance issues?
1. Check number of projects/notes
2. Enable browser DevTools Performance tab
3. Look for heavy animations
4. Check knowledge graph isn't too large

## 📱 Mobile Considerations

All features work on mobile but:
- **Parallax**: Disabled on touch devices
- **Glow effect**: Simplified on mobile
- **Search**: Touch-friendly modal
- **Filters**: Stack vertically on small screens
- **Transitions**: Reduced on slower devices

## ♿ Accessibility Tips

✅ All features are accessible:
- Keyboard navigation throughout
- Screen reader optimized
- High contrast focus states
- Reduced motion support
- Semantic HTML

Test with:
- Tab through page elements
- Press Ctrl+K for search
- Use arrow keys in search
- Enable "Reduce motion" in OS settings

## 📚 Documentation

- **FEATURES.md**: Complete feature documentation
- **IMPLEMENTATION.md**: Implementation details & checklist
- **README.md**: Project overview

## 🎯 Common Tasks

### Create a project with image
```json
{
  "id": 1,
  "title": "Project Name",
  "description": "Description",
  "image": "path/to/image.jpg",
  "tags": ["Tag"],
  "year": 2024,
  "url": "https://example.com"
}
```

### Link from note to project
In note content, you can use HTML:
```json
{
  "content": "<p>See my <a href='#project-1'>Design System Project</a> for details.</p>"
}
```

### Create note series
Use consistent naming in notes:
```json
[
  { "title": "Series: Part 1 - Introduction", "tags": ["Series"] },
  { "title": "Series: Part 2 - Implementation", "tags": ["Series"] },
  { "title": "Series: Part 3 - Conclusion", "tags": ["Series"] }
]
```

### Add custom data attributes
Notes and projects support all custom data:
```json
{
  "id": 1,
  "title": "Project",
  "description": "Desc",
  "featured": true,
  "difficulty": "Advanced",
  "timeline": "3 months"
}
```

Access in code:
```javascript
const project = getProjectById(1);
console.log(project.featured);      // true
console.log(project.difficulty);    // "Advanced"
```

## 🚀 Next Steps

1. **Add your projects** to `data/projects.json`
2. **Add your notes** to `data/notes.json`
3. **Customize colors** in `css/global/variables.css`
4. **Deploy to GitHub Pages**

## 📞 Support Resources

- Check console for errors: `Ctrl+Shift+K`
- Validate JSON: https://jsonlint.com
- Test accessibility: https://www.wave.webaim.org
- Performance check: https://web.dev/measure

---

**Need Help?** See FEATURES.md for detailed documentation  
**Want Details?** See IMPLEMENTATION.md for technical specs  
**Ready to Deploy?** Push to GitHub Pages!
