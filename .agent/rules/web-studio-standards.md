---
trigger: glob
globs: "*.html, *.css, *.js, tests/*.js"
description: "Offline vanilla HTML/CSS/JS, WCAG 2.2 AA, dual-env CommonJS export, and anti-template rules for Prompt Builder Studio."
---

<!-- Adapted from D:\CODE-REPO\ECC\rules\web\{coding-style,design-quality,security,testing}.md -->

# Web Studio Standards (`prompt-builder_ps`)

- **Zero-CDN offline frontend**: Keep `index.html`, `tokens.css`, `styles.css`, `icons.js`, `prompt_catalog.js`, and `app.js` bundler-free with zero external CDN dependencies.
- **Dual-env JS parity**: Preserve `if (typeof module !== 'undefined' && module.exports)` exports in `app.js` and `prompt_catalog.js`, and keep 20 presets / 22 architectures synchronized with `prompt_catalog.py`.
- **Design tokens & craft**: Follow `design-system/prompt-builder/MASTER.md` and CSS custom properties in `tokens.css` across Dark Studio and Light Studio; avoid `transition: all`, animate compositor properties (`transform`, `opacity`), and use `tabular-nums` for dynamic counters.
- **XSS & debug hygiene**: Render user prompts, AI responses, and history text via `textContent` / safe DOM nodes (never raw `innerHTML = userInput`); remove stray `console.log` before finishing.
- **Accessibility (WCAG 2.2 AA)**: Use semantic HTML, `aria-label` on icon-only buttons, `aria-live` for status updates, visible `:focus-visible` outlines, >= 24x24px hit targets, and `Escape` + focus restore on drawers/modals.
- **Verification**: Run `node tests/test_prompt_catalog_frontend.js`, `node tests/test_challenger_m2.js`, `node tests/test_evolution_features.js`, and verify live UI via Chrome DevTools MCP on `http://127.0.0.1:8080`.
