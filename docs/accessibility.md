# Accessibility

Pooliva uses semantic landmarks, labelled form controls, visible focus states, and a right-to-left document direction. Status and validation messages use appropriate live semantics without moving keyboard focus unexpectedly.

The public landing, login, and registration routes are checked with Playwright and Axe. Keyboard review covers the same paths at desktop and narrow widths. Colour is never the only indication of transaction direction or budget state.

Motion remains decorative and must respect reduced-motion preferences when introduced.
