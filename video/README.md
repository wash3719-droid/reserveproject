# Reserve launch film

A 54-second product launch film for Reserve Protocol, built with Remotion, React and TypeScript.
This folder is its own workspace: nothing here is imported by the website or deployed.

## Outputs

| Composition | Size | Use |
| --- | --- | --- |
| `ReserveLaunch` at `--scale=2` | 3840 × 2160, 60 fps | Master |
| `ReserveLaunch` downscaled from the master | 1920 × 1080, 60 fps | X |
| `ReserveLaunchVertical` | 1080 × 1920, 60 fps | TikTok, Reels (recomposed, not cropped) |

```
npm install
npm run audio            # renders the music and sound-design stems to public/audio
npm run vo-cues          # writes the narration cue sheet (SRT + CSV)
npm start                # Remotion Studio
npm run render:master    # 4K master
npm run render:x         # X version, downscaled from the master with ffmpeg
npm run render:vertical  # vertical version
npm run stills -- --comp=ReserveLaunch --frames=0,960,1500
```

In cloud containers add `--browser-executable=/opt/pw-browsers/chromium` to renders.
Renders use one browser tab (`remotion.config.ts`); more tabs made layers drop out for single frames.

## Structure

- `src/config/brand.ts` colours, type and logo geometry, mirrored from the site's tokens and `Logo.tsx`.
- `src/config/timing.ts` the storyboard, every cue, and the narration windows. Picture and sound both read it.
- `src/config/copy.ts` all words, the preview label, the disclaimer, and the website URL slot.
- `src/scenes/` one component per scene. `src/components/app.tsx` is the Reserve app rebuilt from its real components (header, demo banner, markets table, create form, market page, positions).
- `src/data/demo.ts` demo markets, mirrored from the app's demo data. All fictional.
- `src/audio/timeline.ts` the score sections and every sound cue; `scripts/generate-audio.ts` synthesises them. No samples, nothing to license.

## Missing production assets

- **Voiceover.** Not recorded. A natural human read could not be produced here, and the brief rules out
  synthetic narration, so the film ships without one. The script is timed in `VO` in
  `src/config/timing.ts`; `npm run vo-cues` exports it as SRT/CSV for the session. To add the read: save it as
  `public/audio/reserve-vo.wav` (48 kHz, starting at 00:00), set `voiceover: true` in `src/audio/mix.ts`
  (the score ducks under each line), and re-render. Re-time lines in `VO` if the read runs long.
- **Website URL.** No official URL confirmed. Set `url` in `src/config/copy.ts` to show it on the end card.

## Claim rules

The app isn't live. Every interface shot is labelled "Product preview · Demo data", the demo banner from the
app stays visible, and the end card says the interface uses demo data. No real transactions, protocol
liquidity, user counts, revenue or returns appear anywhere.
