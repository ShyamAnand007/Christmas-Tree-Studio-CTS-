# Christmas Tree Studio
Interactive 3D tree decorator: landing view, editing studio and presentation view, all in one continuous scene.

## Run
Node 18+. `npm install`, then `npm run dev` (http://localhost:5173). `npm run build` and `npm run preview` for production.

## Code
- `src/store.js`: Zustand store, undo/redo, local saving, validation of imported and shared designs.
- `src/scene.jsx`: procedural tree (instanced needle sprigs), decorations, lights, snow, camera, PNG export.
- `src/main.jsx`: landing, studio and presentation interface. `src/styles.css`: styling.

## Features
Four tree styles; size, snow and brightness controls; nine decoration types with place, select, recolour, rotate, resize, drag and remove; decorations attach to branch points; bloom; automatic saving; warm, cool and multicolour twinkling lights; snowfall toggle; undo/redo (Ctrl/Cmd+Z, Shift to redo); Save; PNG, JSON export/import; share link.

## Limitations
- The tree and decorations are procedural; no GLB models, so it is stylised-realistic rather than photorealistic.
- Bulbs bloom but light the scene through two shared lights, not one each.
- Attachment points follow the branch layout; there is no per-needle collision, so some needles overlap decorations. Dragging snaps between points.
- Share links encode the design in the URL; nothing is uploaded. Opening one replaces your saved design (Undo restores it until reload).
- Fewer source files than the suggested structure.

## Use your own tree model
Save it as `public/models/tree.glb` and reload. It needs to be upright (Y up), self-contained and without Draco or KTX2 compression. It replaces the built-in tree and stand, and decorations and bulbs attach to its outer surface. Tree styles then only change its proportions, and the snow slider has no effect. Without the file, the built-in tree is used. Credit the author if the licence asks for it.

## Festive extras
Synthesized Silent Night (starts after your first click; toggle at the bottom), SVG garland and baubles, and a surprise: drag to spin the tree fast. Click or press Escape to rebuild it.
