# Ishan Panta

[Personal site](https://ishanpanta.com.np) built with Next.js 14, TypeScript and Tailwind CSS.

## Run locally

```bash
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000). Scroll to fly or click **Scroll to explore** to play the sequence. Click **Pause flight** or scroll manually to take control. Sound starts off.

## Build

```bash
bun run lint
bun run build
```

The static export goes to `out`. A push to `main` triggers the Cloudflare deployment workflow.

## The flight

- `src/components/Flight.tsx` maps scroll to the canvas, pauses offscreen and holds the opening composition for reduced motion.
- `src/components/flight/scene.ts` stages the climb, ignition and fall. The sun and feather textures are drawn once in `art.ts` and `wings.ts`.
- The [artwork notes](ARTWORK.md) cover the sky and two figure poses. The score is “ILLUSION OF CONTROL” by Mattia Cupelli.
- Cormorant Garamond and Inter are served locally through Fontsource.
- `src/lib/content.ts` holds the profile and project links. The build reads the public GitHub calendar and omits the contribution total if unavailable.
