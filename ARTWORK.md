# Flight artwork

The built-in image generator produced the following three layers. The site uses WebP copies. The canvas draws both wings, the sun and its corona, sparks and loose feathers. The social preview in `public/og.png` captures the opening composition without the controls.

## Sky

`public/flight/sky.webp`

```text
Use case: stylized-concept. Create a wide landscape 16:9, 2560x1440, edge to edge, exquisite Romanticist mezzotint oil painting of dark, softly illuminated storm clouds around a huge opening of EMPTY sky, as if in the upper atmosphere. A celestial sky without ground, sun or subject, for a mythological film. Arresting chiaroscuro rendered in BLACK COFFEE, charcoal, burnt sienna, old gold, pale amber, copper fire. Antique, analogue, very fine tactile film grain and rich inky shadows.
Composition is crucial. The entire left 46 percent from top to bottom is nearly black, deep subtly textured umber smoke and emptiness. Almost the entire upper half is empty dark soot sky. At 69% from left and 36% from top there is a huge CLEAR opening of very softly hazy burnt amber negative space, clear of clouds, where a sun will be composited later. Do NOT paint a sun or light source. Beautifully detailed billowing sculptural clouds with intensely glowing golden sunset rim light rising from the lower RIGHT corner and right edge, curling upward and inward like a crashing ocean wave, lots of tiny golden wispy details and dry brush work. Lower edge has a lower bank of moody dark roiling clouds, receding into haze at center, catching glints of honeyed gold on the tops and fading completely into darkness in the lower left. Make the edges very deep dark, vast scale, very dramatic indirect light from an unseen fire high in the sky on the right. Almost monochrome luminous golden ochre on inky brown-black. Inspired by the skies of John Martin, Gustave Dore and JMW Turner. NOT modern digital fantasy art, no saturated colors. NO sun, no spot or disc, no land, no horizon, no stars, no people, no birds, no wings, no objects, no text, no borders.
```

## Ascent

`public/flight/ascent.webp` has a transparent background. It is an engraved still from Google Flow, in white line on black. The figure is seen from behind, and the raised hand points to the upper left. It matches the first frame of the fall.

## Fall

`public/flight/turn/` holds 128 transparent frames of the turn from reach to fall. They come from one Google Flow clip (Veo 3.1 Lite) with a fixed first and last frame. The frames are spaced by equal motion, not by equal time. `src/components/flight/turn-boxes.json` holds the offset of each trimmed frame.
