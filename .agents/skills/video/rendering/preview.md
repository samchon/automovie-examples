# Direct film render review

## Preview the cut

Use inexpensive playback of the timed cut to judge pace, action and framing. Locate spatial defects with [frames](../../visual-debugging/capture.md#times) around the decisive action and joins. Use a timed export if the preview drops frames.

Use `pnpm run render --draft --subject <name> --from <s> --to <s>` for an interval preview. The clip goes to `media/automovie/<name>/previews/draft.mp4` by default. Give each retained variant its own `--out` directory. Omit `--views` to use the delivery camera. For a hidden relationship, choose an inspection view with `--views` and add `--grid`, `--trail` or `--overlay` for the needed witness. A `--slow-motion 0.2` clip advances by 0.2 source seconds per playback second. Record the observed rate and keep the source-speed review open until someone watches it.

Before a costly full render, inspect a short beauty passage at the output raster with the intended effects. Include the cut, support change or focus move that makes it representative. Use the same production source and placements. For a shorter delivery-quality render, register a subject that preserves the relevant intervals and joins.

## Beauty checks

Use delivery rendering or plain beauty capture for shutter and lens sampling. Guide passes and the interactive viewer are diagnostic views. Compare consecutive frames and the played cut where an effect depends on time.

- Check that the finished silhouette serves the adopted look.
- Follow contacts and moving edges for intersections, hidden cues and flicker.
- Check the cut for lost focus, broken shadows or unintended exposure jumps.
- Follow actor and prop state through transitions and sampled shot tails.

An exact camera occlusion check can refuse drawables such as transmissive glass, cutout foliage or two-sided cloth. If a required numeric limit cannot be measured by that audit, keep it open until a supported check measures it.

## Decoded picture

Compare drawn and decoded frames at matched times and delivery size on the same display path. Interpret each frame's color encoding before comparing tone. Check thin saturated edges, dark areas and small lettering where the cut uses them. Repair the export if the defect first appears in the decoded frame.

Use an external renderer only through a verified export that preserves the commissioned shots, controls and effects.
