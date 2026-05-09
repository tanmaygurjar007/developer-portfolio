// Content management utilities for data-driven rendering

/**
 * Generate URL-safe slug from text
 * @param {string} text - Text to slugify
 * @returns {string} Slugified text
 */
export function slugify(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Format date for display
 * @param {string|Date} dateStr - ISO date string or Date object
 * @param {string} format - 'short', 'long', or 'month-year'
 * @returns {string} Formatted date
 */
export function formatDate(dateStr, format = 'short') {
    if (!dateStr) return '';
    
    const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
    if (isNaN(date.getTime())) return '';

    const options = {
        short: { month: 'short', day: 'numeric', year: 'numeric' },
        long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
        'month-year': { month: 'long', year: 'numeric' },
    };

    return date.toLocaleDateString('en-US', options[format] || options.short);
}

/**
 * Highlight search terms in text
 * @param {string} text - Original text
 * @param {string} query - Search query
 * @returns {string} HTML with highlighted terms
 */
export function highlightMatches(text, query) {
    if (!query || !text) return text;

    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Max length
 * @param {string} suffix - Suffix to append (default: '...')
 * @returns {string} Truncated text
 */
export function truncate(text, length = 150, suffix = '...') {
    if (!text || text.length <= length) return text;
    return text.substring(0, length).trim() + suffix;
}

/**
 * Filter array by search query across multiple fields
 * @param {Array} items - Array of objects to filter
 * @param {string} query - Search query
 * @param {Array} fields - Fields to search in
 * @returns {Array} Filtered items
 */
export function filterByQuery(items, query, fields = []) {
    if (!query || !fields.length) return items;

    const q = query.toLowerCase();
    return items.filter((item) =>
        fields.some((field) => {
            const value = item[field];
            if (!value) return false;
            
            if (Array.isArray(value)) {
                return value.some((v) => String(v).toLowerCase().includes(q));
            }
            
            return String(value).toLowerCase().includes(q);
        })
    );
}

/**
 * Sort array by field with optional direction
 * @param {Array} items - Array to sort
 * @param {string} field - Field to sort by
 * @param {string} direction - 'asc' or 'desc'
 * @returns {Array} Sorted array (creates new array)
 */
export function sortByField(items, field, direction = 'asc') {
    const sorted = [...items];
    
    sorted.sort((a, b) => {
        const valA = a[field];
        const valB = b[field];

        if (typeof valA === 'string') {
            return direction === 'asc'
                ? valA.localeCompare(valB)
                : valB.localeCompare(valA);
        }

        if (typeof valA === 'number') {
            return direction === 'asc' ? valA - valB : valB - valA;
        }

        if (valA instanceof Date) {
            return direction === 'asc' ? valA - valB : valB - valA;
        }

        return 0;
    });

    return sorted;
}

/**
 * Group items by field value
 * @param {Array} items - Array to group
 * @param {string} field - Field to group by
 * @returns {Object} Grouped object
 */
export function groupByField(items, field) {
    return items.reduce((groups, item) => {
        const key = item[field];
        if (!groups[key]) groups[key] = [];
        groups[key].push(item);
        return groups;
    }, {});
}

/**
 * Extract unique values from array field
 * @param {Array} items - Array of objects
 * @param {string} field - Field name
 * @returns {Array} Unique values
 */
export function getUniqueValues(items, field) {
    const values = new Set();
    
    items.forEach((item) => {
        const value = item[field];
        if (Array.isArray(value)) {
            value.forEach((v) => values.add(v));
        } else if (value) {
            values.add(value);
        }
    });

    return Array.from(values);
}

/**
 * Create cache key from parameters
 * @param {string} namespace - Cache namespace
 * @param {...any} keys - Cache keys
 * @returns {string} Cache key
 */
export function createCacheKey(namespace, ...keys) {
    return `${namespace}:${keys.join(':')}`;
}

/**
 * Simple memoization utility
 * @param {Function} fn - Function to memoize
 * @param {Object} options - Options (e.g., cache storage)
 * @returns {Function} Memoized function
 */
export function memoize(fn, options = {}) {
    const cache = new Map();
    const maxSize = options.maxSize || 100;

    return function (...args) {
        const key = JSON.stringify(args);

        if (cache.has(key)) {
            return cache.get(key);
        }

        const result = fn.apply(this, args);

        if (cache.size >= maxSize) {
            const firstKey = cache.keys().next().value;
            cache.delete(firstKey);
        }

        cache.set(key, result);
        return result;
    };
}

/**
 * Debounce function execution
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function} Debounced function
 */
export function debounce(fn, delay = 300) {
    let timeoutId;

    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Throttle function execution
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Limit in ms
 * @returns {Function} Throttled function
 */
export function throttle(fn, limit = 300) {
    let inThrottle;

    return function (...args) {
        if (!inThrottle) {
            fn.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

/**
 * Fetch and parse JSON data with caching
 * @param {string} path - Path to JSON file
 * @param {Object} options - Options (e.g., cache)
 * @returns {Promise<Object>} Parsed JSON data
 */
export async function loadData(path, options = {}) {
    const cacheKey = createCacheKey('data', path);
    
    if (options.cache && window.__dataCache?.[cacheKey]) {
        return window.__dataCache[cacheKey];
    }

    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`Failed to load ${path}`);
        
        const data = await response.json();
        
        if (options.cache) {
            window.__dataCache = window.__dataCache || {};
            window.__dataCache[cacheKey] = data;
        }

        return data;
    } catch (error) {
        console.error(`Error loading data from ${path}:`, error);
        return null;
    }
}
