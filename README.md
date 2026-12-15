# Ishan Panta

[Personal site](https://ishanpanta.com.np) built with Next.js 14, TypeScript and Tailwind CSS.

## Run locally

```bash
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000). Scroll to fly or click **Scroll to explore** to play the sequence. Click **Pause flight** or scroll manually to take control.

## Build

```bash
bun run lint
bun run build
```

The static export goes to `out`. A push to `main` triggers the Cloudflare deployment workflow. The same workflow also runs every night, so the contribution graph stays current.

## The flight

- `src/components/Flight.tsx` maps scroll to the canvas, pauses offscreen and holds the opening composition for reduced motion.
- `src/components/flight/scene.ts` stages the climb, ignition and fall. The sun and feather textures are drawn in `sun.ts` and `wings.ts`, and `turn.ts` scrubs the filmed fall.
- The [artwork notes](ARTWORK.md) cover the sky, the reach and the filmed fall.
- `src/components/Contributions.tsx` draws the GitHub year as a feather, one strand per day.
- Cormorant Garamond and Inter are served locally through Fontsource.
- `src/lib/content.ts` holds the profile and project links. The build reads the public GitHub calendar and omits the contribution total if unavailable.
