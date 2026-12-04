# Portfolio media

The video gallery lives at `/portfolio.html`. Its display order and content come
from `src/projects-data.js`. There is no separate HTML card to maintain.

## Add a video

1. Keep the original video wherever you normally store source media.
2. Prepare an MP4 for the web and a JPEG cover (requires `ffmpeg` and `ffprobe`):

   ```sh
   npm run media:prepare -- /absolute/path/to/video.mov energy-study 3.5
   ```

   `energy-study` is a unique lowercase filename; `3.5` is the cover frame time
   in seconds. The command preserves the original, refuses to overwrite existing
   outputs, and creates `public/projects/energy-study.web.mp4` and `energy-study.jpg`.
   It uses H.264/AAC, a maximum dimension of 1280px and fast-start playback.

3. Copy the printed entry into the `projects` array in `src/projects-data.js`.
   Set a readable `title`, optional `description`, `year`, and `tag` array.
4. Open Portfolio and check the cover on desktop/mobile, playback and sound.
   The cover is cropped to 4:3; the player preserves the full video frame.
   Use `posterPosition: '50% 35%'` if the cover needs different framing.

Example:

```js
{
  id: 'energy-study',
  title: 'Energy Study',
  type: 'video',
  src: '/projects/energy-study.web.mp4',
  poster: '/projects/energy-study.jpg',
  duration: 24.5, // seconds; optional, displayed as 0:25
  year: '2026', // optional
  tag: ['Unity', 'VFX'], // optional
  description: 'A short description of the effect.', // optional
},
```

Only covers load in the gallery; video downloads begin when a visitor opens a
work. Missing covers use a neutral fallback. The viewer provides native playback
controls, Previous/Next, Escape to close, and keyboard focus restoration.

To link directly to a work, use `/portfolio.html?work=<id>`, where `<id>` is its
entry's unique id (for example, `shaders-reel-2026`). The link opens that work in
the player; closing it returns to the gallery.

## Custom gallery covers

Set `cover: '/projects/my-custom-cover.jpg'` on any project to use a separate
gallery image, including projects with several videos. A 4:3 image fits the
card without cropping. `posterPosition` controls the crop for other ratios.
The video's `poster` still appears in the player and clip selector; omitting
`cover` preserves the default cover from the first video's poster or image.

Living Ink uses `living-ink-cover.jpg`, a crop focused on the four cards from
the source video at 20 seconds.

## Images and custom exports

For an image use `type: 'image'` and `src: '/projects/image.jpg'`. Images open in
the same viewer. `poster` and `duration` are unnecessary.

You can also export videos manually and reference them directly. Use a
browser-compatible MP4 with H.264 video, AAC audio, and the `moov` atom at the
start (`ffmpeg -movflags +faststart`). For large future collections, media can
be hosted elsewhere and referenced with full HTTPS URLs.

Files in `public/` are served without that prefix. Adding/removing an entry
controls visibility; removing an entry does not delete its media files.

## Several videos in one card

Use `videos` instead of the single `type`, `src`, `poster`, and `duration` fields:

```js
{
  id: 'effect-name',
  title: 'Effect Name',
  tag: ['Unity', 'VFX'],
  description: 'A short introduction to the effect.',
  videos: [
    {
      id: 'demo',
      title: 'Demo',
      src: '/projects/effect-demo.web.mp4',
      poster: '/projects/effect-demo.jpg',
      duration: 20,
      description: 'What this particular clip shows.',
    },
    // Add breakdowns, variants or close-ups here, each with a unique clip id.
  ],
},
```

The first video supplies the card cover and plays when the card opens. Videos
stay in array order; the card count and thumbnail selector update automatically.
Only the selected video loads, and switching releases the previous player.
Single-video and image entries continue to use the original format.

A specific clip can be linked as
`/portfolio.html?work=honeycomb&clip=breakdown`. Unknown clip ids open the first
clip; unknown project ids leave the gallery visible. Closing the player clears
its URL parameters. The original Unity exports can remain outside this repo;
only prepared web files need to be copied into `public/projects/`.

## Crystal Dome selection

The `crystal-dome` card contains one overview and three complementary detail
clips, all in 16:9. Original exports remain at
`/Users/alexw/Documents/UnityProjects/VFX Portfolio/Videos/CrystalDome/FINAL/`;
the three detail clips come from its `shots/` subfolder.

| Clip | Original file | Used range | Cover time |
| --- | --- | --- | --- |
| Overview | `CrystalDome_final.mp4` | Full 17 s | 3 s |
| Refraction | `refraction_detail_rise_16x9.mp4` | Full 6 s | 2.7 s |
| Impact | `hit_close_right_16x9.mp4` | Full 7 s | 3 s |
| Shatter | `break_close_16x9.mp4` | 0–3.8 s | 2.85 s |

Web exports use the preparation script's H.264/AAC settings at 1280 × 720,
preserving the source frame rate. Shatter uses the same settings with
`-t 3.8` to remove the empty ending after the shards fall. The overview plays
first and supplies the gallery cover; each detail is selected inside the same
card. Direct link: `/portfolio.html?work=crystal-dome`.
