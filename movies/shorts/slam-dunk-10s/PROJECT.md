# Slam Dunk, 10 Seconds

## Overview and look

A 10-second direct 3D film of one half-court basketball possession that ends in a dunk. The viewer follows the ball from a moving dribble through a pass and catch, a drive past a recovering defender, a dunk through the ring and the landing and recovery that follow. The film benchmarks AutoMovie's stock motion, ball custody and delivery on a real installed production. [Basketball motion issue #4276](https://github.com/samchon/automovie/issues/4276)

The look is a plain gym under even overhead light, with a broadcast-style camera from the sideline that keeps the passer, the ball and the receiver in frame from the release to the catch, then follows the drive to the score.

## Commissioned scope

- One film, `possession`, exactly 10 seconds.
- Dribbling, passing and catching while moving; the defender's reaction; the jump, dunk, landing and recovery. Each is composed from public `@automovie/motions` laws on the installed SDK.
- The ball's custody is explicit from the first dribble to the last frame. The hands touch the ball where they hold it, and the dunk's ball passes through the ring opening on the displayed frames, checked with `AutoMovieMotionHumanThrowCatch.BallPlay.crossing`.
- Feet keep real support at every contact, and the bodies stay continuous across every action boundary.
- The camera shows the flow from the pass's release to its catch, and the score.
- Review: the whole film at normal speed, 100 distinct frames in time order over the 10 seconds, and the frames before and after every key contact and transition, for popping, penetration, flicker and missed handoffs.
- Excluded: sound, captions, generated video, a narrative screenplay with Evidence passes.

## Representation

Three stock polygon men from `@automovie/human`: the handler (blue 1), the wing (blue 2) and the defender (white 1). The ball is `AutoMovieArchetypeSphericalBall` kind `basketball`; the hoop is `AutoMovieArchetypeBasketballHoop` on a fixed stand. The stock hoop has no net, so the film shows none. The floor and the court lines are coarse forms.

## Adopted approach

- Story route: the commission fixes the beats, so the film starts from a short timed beat text in [the screenplay](docs/body/screenplay/possession/010-possession.md) without narrative passes.
- Control channels: none; the delivery is the direct 3D film.
- Silent film.

## Finishing approach

Coarse delivery. The renderer's default camera response, with no physical light units. The gym is lit by a sky-to-floor hemisphere fill and one key from above the basket end. No camera response, detail or finishing is commissioned.

## Tools and operating constraints

- SDK and CLI: the AutoMovie checkout that contains this workspace, linked through `../packages/*` and `tools/`. The revision used for each render is recorded in the benchmark record.
- Runtime: Node.js 22.23.2, pnpm 12.18.0, Windows.
- The production was written by one Claude Code session acting as director and film author. No writer, Evidence or reviewer subagent was started, because the operator did not authorize subagents for this benchmark.

## Authority and open choices

- Fixed by the commission: running time, the beats above, the camera covering the pass from release to catch and the score, and the real ring crossing.
- Delegated to the director: blocking, players' bodies and skills, the camera path, the defender's actions and who holds the ball at the end.

## The delivery profile

- 1280 x 720, progressive, 10 s at 30/1 fps (300 frames).
- MP4, H.264.
- BT.709 primaries, transfer and matrix, limited range.
- No captions or audio.
