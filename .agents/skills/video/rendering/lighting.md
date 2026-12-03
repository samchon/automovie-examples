# Direct film lighting

## Sources

Place lights at the [motivated sources](../../motion/cameras-and-lights.md) established for the shot. Set the key from its source. Add fill or edge light when the intended figure and background need separation.

Stage a light if a [flame or screen](../../development/entities.md#flames-screens-and-lettering) must cast direct light. Source environment maps through [asset sources](../../3d-modeling/sources.md).

Light a representative shot before matching its neighbors. Compare the sequence in cut order for where the eye lands and how faces, materials and backgrounds read. Keep changes motivated by the action or adopted look.

If the cause of a lost cue is unclear, compare clay and beauty from the same camera under [form inspection](../../3d-modeling/inspection.md#light-and-material). Adjust the lighting contrast when a competing area draws the eye. Check exposure when the entire image is too light or dark.

## Shadows

For a missing cast shadow, check `environment.shadows.enabled`, the source's `castShadow` and the caster's position in the shadow bounds. Use a shadow-casting directional, point or spot source when the effect needs a shadow map.

## Indirect light

Use `occlusion` in the film's `shading` when indirect light leaves gaps or contacts too bright. Match its radius to the gap scale.

For diffuse bounce from the set, put its static geometry and lights on the probes' layer. Keep actors off that layer so they receive the bounce without baking their movement into it. Place the probes in lit space, clear of solid surfaces. Change their revision when included geometry, materials or lights change. Inspect the affected surfaces for light leaks and halos.

## Visible atmosphere

Use the scene's `medium` when haze should reveal a light or attenuate distant shapes. In beauty, check what the medium hides, how blockers shape a shaft, and what remains visible through the camera move.
