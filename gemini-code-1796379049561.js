/**
 * PathFinder AI — Security & Safe DOM Construction Utilities
 * Enforces strict text node creation (zero raw innerHTML injection) and input clamping.
 */
'use strict';

window.PathFinderSecurity = (() => {
  function sanitizeText(value, maxLength = 500) {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim()
      .slice(0, maxLength);
  }

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function createEl(tag, options = {}) {
    const el = document.createElement(tag);
    if (options.className) el.className = options.className;
    if (options.text !== undefined) el.textContent = String(options.text);
    if (options.attrs) {
      for (const [key, val] of Object.entries(options.attrs)) {
        if (val !== null && val !== undefined) {
          el.setAttribute(key, String(val));
        }
      }
    }
    return el;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  return Object.freeze({
    sanitizeText,
    clampNumber,
    createEl,
    clearNode
  });
})();