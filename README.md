# flat-3d

Interactive 3D model of a Paris flat: the new stair to the 6th floor (15 risers, steel trimmer on two IPE 100 posts), the bookshelf built around the posts, the coat cupboard under the stair, the kitchen and the tiled bathroom.

**Open it:** `index.html` in a browser, or via GitHub Pages once enabled (Settings → Pages → Deploy from branch `main`, folder `/`).

## Use
- Drag to rotate, scroll or pinch to zoom, right-drag to pan.
- Preset views: 3D, From the room, Plan, Elevation, Bathroom, Kitchen, Whole flat.
- Sliders for the bookshelf, cupboard and the "Cut walls at" cut-away (for screenshots).
- Click any part to see its name and size.

## Stack
- Plain HTML/CSS/JS, no build step.
- [three.js r128](https://threejs.org/) (WebGL) and OrbitControls from a CDN.
- `geo.js` builds all the geometry in code (cm units) from the parameters; the page and the exporter share it.
- Tiles are drawn by a small shader (`onBeforeCompile`); the cut-away uses clipping planes.

## Export to OBJ
```
node export.js   # writes flat_3d.obj + .mtl (metres)
```

Dimensions come from the structural study (Walrave), the surveyed plan and the IKEA kitchen plan. Not a construction drawing: check everything on site.
