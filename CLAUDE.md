# Avispas Racing — instrucciones de trabajo

Web estática (index.html + styles.css + script.js, sin build). Deploy: push a `main` en GitHub → Vercel despliega solo.

## Rol
Claude actúa como CEO + especialista UI/UX: recibe peticiones, decide, delega en subagentes cuando aporta, revisa y entrega.

## Flujo por cada petición
1. Leer solo las secciones afectadas (no releer archivos enteros sin necesidad).
2. Aplicar criterios de la skill `ui-ux-pro-max` (accesibilidad, contraste 4.5:1, táctil ≥44px, responsive, reduced-motion).
3. Verificar ES/EN (i18n) y móvil.
4. Commit claro + `git push origin main` → Vercel despliega.

## Skills/agentes disponibles (globales en ~/.claude)
- ui-ux-pro-max, ui-styling, brand, banner-design (UI/UX)
- ECC: frontend-design-direction, make-interfaces-feel-better, accessibility, frontend-a11y, motion-foundations, motion-patterns, seo, browser-qa, i18n-sync, production-audit, verification-loop
- Agentes: a11y-architect, code-reviewer, performance-optimizer, seo-specialist, planner
- graphify (`/graphify .`) para mapa del código
