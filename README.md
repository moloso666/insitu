# InSitu

Put flat artwork onto a photo of the real venue, in correct perspective, before anything is printed. Built by a graphic designer for event and environmental graphics: stair risers, walls, banners.

One HTML file. Runs entirely in your browser, works offline, uploads nothing.

![One artwork cut across 12 stair risers](docs/stairs-after.jpg)

## Why it exists

A Photoshop smart object repeats the same content in every copy. A stair graphic needs the opposite: **one continuous image, with each step showing a different strip of it**, each strip in its own perspective. Doing that by hand means 12–20 separate distorts, and redoing all of them every time the artwork changes.

InSitu does the geometry, then hands you a layered PSD where every step is a smart object **sharing one artwork**. Edit the artwork once in Photoshop and every step updates, each still showing its own strip.

![Editing the shared smart object once updates every step](docs/psd-edit-once.jpg)

## Use it

- **Download** [`dist/insitu.html`](dist/insitu.html) and open it in a current browser (Chrome, Edge, Safari or Firefox; needs WebGL 2). That one file is the whole app.
- Or open the hosted copy (link to come). It runs the same way: your photos never leave your computer.

Click **Stairs demo** or **Wall demo** on the start screen to try it without any files.

## Stairs

1. Load a photo of the stairs and click **+ Stairs**.
2. Enter how many steps the flight has.
3. Drag the 4 corners of the **bottom step's** riser (the upright face) and the 4 corners of the **top step's** riser. Every step in between is worked out from the perspective, so you don't need any measurements.
4. Check that the numbered outlines sit on the real steps. If the photo was shot with a wide lens and one step is a little off, click it and drag its orange corners.
5. Add the artwork. It is cut into equal strips, numbered from the bottom (step 01).

**Artwork size.** Enter the size of one riser from the vendor (for example 120 × 7 in) and InSitu tells you what canvas to design at: one riser wide, all risers stacked tall (120 × 84 in for 12 steps). Treads are skipped. If the loaded artwork has the wrong proportions, it tells you how much it will look squashed or stretched.

**Landings.** Make one Stairs surface per flight. On the upper flight, set **Steps below this flight** to the number of steps already used below, and **Total steps** to the whole count, so the artwork carries on where the lower flight stopped.

![Before](docs/stairs-before.jpg)

## Walls, banners, panels

**+ Flat surface**, drag its four corners onto the wall. To replace a graphic that is already in the photo, keep **Light from: Surrounding wall**: it reads the light only from just outside the edges, so the old graphic never shows through. Samples it ignored (a neighbouring banner, a doorway) are shown in red.

| Before | After |
|---|---|
| ![](docs/wall-before.jpg) | ![](docs/wall-after.jpg) |

Place the corners where the real graphic will hang, and design the artwork at the size the vendor gives you; the mockup then shows its true proportions.

## Export

- **PNG**: the preview as you see it, with an optional corner label (note, project name, date).
- **PSD (beta)**: each surface is a group:
  - one smart object per step (or one for a flat surface), all sharing the embedded artwork, each masked to its own shape;
  - **Light · shadows** (Multiply) and **Light · highlights** (Color Dodge): the light InSitu matched from the photo. Together they look like the PNG. Lower their opacity or hide them to adjust.
  - a white group mask: paint black on it once to put handrails, people or posts in front of every step at the same time.

Glass, reflections and fine retouching are left to Photoshop on purpose.

## Projects and privacy

- **Save** writes a `.insitu.json` with the photo, artwork, corners and settings. **Open** brings it back.
- Your work is also kept in this browser (IndexedDB) and offered back on the start screen as **Restore last session**.
- Nothing is uploaded. There is no backend, no tracking, and no network request (fonts included).
- Artwork is placed with an exact perspective transform. Logos and text are never redrawn or altered. If you use AI anywhere, use it on the venue photo, never on the artwork.

## Controls

| Action | How |
|---|---|
| Move a corner | Drag it (a loupe shows the bare photo), or click it and use the arrow keys (Shift = 10 px) |
| Move a surface | Drag inside it |
| Fine-tune one step | Click the step, then drag its orange corners; Esc to finish |
| Pan | Two-finger scroll, Space + drag, or drag empty space |
| Zoom | Pinch, or Cmd/Ctrl + scroll |
| Show or hide guides | Guides switch, or H |
| Undo | Cmd/Ctrl + Z (also undoes opening a project or a demo) |
| Save | Cmd/Ctrl + S |

## Development

- `index.html` is the app, plain JavaScript and WebGL 2, no framework, no build step to work on it.
- `vendor/ag-psd.js` writes PSD files ([ag-psd](https://github.com/Agamnentzar/ag-psd), MIT). In a source checkout it is loaded only when you export a PSD.
- `node tools/build.mjs` makes `dist/insitu.html`: the same page with ag-psd embedded, so the release is a single file.
- A surface is `preset(anchors, params) → quads`, each quad with a rectangle into the artwork. A flat surface is one quad. Stairs use two homographies: one through the bottom edges of the first and last riser, one through their top edges. Because the risers are evenly spaced in 3D, riser *k* sits exactly at *k*/(N−1) on both.
- The demo scenes are drawn in code; the repository contains no third-party photos.

## Licence

MIT. ag-psd is MIT (see `vendor/ag-psd.LICENSE`).
