# Flight artwork

The art is white engraved line on black. The figure comes from Google Flow. The canvas draws the wings, the sun and its corona, the stars, the sparks and the loose feathers. The social preview in `public/og.png` captures the opening composition without the controls.

## Sky

`public/flight/sky.webp` is a plain black image. The canvas draws the stars on top of it.

## Ascent

`public/flight/ascent.webp` has a transparent background. It is an engraved still from Google Flow, in white line on black. The figure is seen from behind, and the raised hand points to the upper left. It matches the first frame of the fall.

## Fall

`public/flight/turn/` holds 128 transparent frames of the turn from reach to fall. They come from one Google Flow clip (Veo 3.1 Lite) with a fixed first and last frame. The frames are spaced by equal motion, not by equal time. `src/components/flight/turn-boxes.json` holds the offset of each trimmed frame.
