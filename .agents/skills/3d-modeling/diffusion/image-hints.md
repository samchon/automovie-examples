# Image hints

Supply a reference image when appearance is decided.

## One image

Each image given to the model shows:

- one uncropped subject filling most of the frame, with a margin on every side
- a plain contrasting background or real transparency
  - Never use a gradient or reflective floor.
- even diffuse light without glare or hard shadows
  - A shadow becomes a dark patch in the texture.
- a distant front or three-quarter view with a long lens
  - Perspective distortion becomes geometry.
- the face and hands large enough to read, with the fingers apart
- the resolution in the model guide
  - Disable enhancement that redraws input details.

If the model crops or removes backgrounds, provide a square image with a real alpha channel to protect the silhouette.

Glass, mirrors, hair and thin wires reconstruct poorly, so give such a subject an opaque reference or build its thin parts in code.

## Pose

Keep the limbs apart and remove large props before rigging. Use the target skeleton's A-pose or T-pose.

## Several views

For multi-view input, follow the model's view list and order. Keep light, style, distance and scale consistent, isolate the subject and show distinct sides.

Use registered views from one shape where available. Otherwise use a model-supported turnaround or generate missing views from the first.
