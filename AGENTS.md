# Architecture rules

- Render both bottom navigation bars through NavigationDock (exact Figma dock values as inline styles), portaled to document.body without opacity animations on its ancestors; this keeps their glass styling consistent and allows backdrop blur to sample page content outside animated route layers.