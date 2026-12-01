# Possession study

The values the film's players, ball and timing take, and where each comes from.

## Players

Professional players are tall and heavy for their height. Rookie classes since about 1980 have plateaued in height while their weight kept rising; the 2009 class averaged 202.1 cm and 101.6 kg, a body mass index of 24.8. [Top End Sports, from Basketball Reference rookie data](https://www.topendsports.com/sport/basketball/anthropometry-nba.htm)

The film takes a BMI of 24.8 for each player's mass at his stature: a 1.88 m guard (87.7 kg), a 1.98 m wing (97.2 kg) and a 2.01 m defender (100.2 kg). Each body is the stock ANSUR average man with its lengths scaled to that stature and its girths scaled so the drawn volume matches the mass (girth factor `sqrt(mass / (78.36 kg x s^3))` for a length factor `s`). The head keeps its size.

## Ball and hoop

The ball is the stock basketball (`AutoMovieArchetypeSphericalBall`, kind `basketball`) with its own diameter, mass and restitution. The hoop is the stock `AutoMovieArchetypeBasketballHoop` with its ring at its regulation 3.05 m.

## Timing

- Dribble: the SDK's moving dribble solves each push from where the hand takes the ball back; its bounce period follows the performer's skill.
- Chest pass: the SDK's provisional 0.42 s from release to the target. A standing chest pass study was not found; a wheelchair chest pass to a target 3 m away left the hand at 5.3 m/s in experienced players, which brackets a 4 m pass of about 0.4 to 0.8 s. [Shimizu et al., World Physiotherapy congress proceeding](https://world.physio/congress-proceeding/differences-chest-pass-motion-wheelchair-basketball-depending-experience)
- Dunk: the SDK's dunk law solves the leap from the reach the hands need at the ring and the performer's jump; the hang defaults to 0.4 s.

## Passing and catching on the move

The commission asks for the pass and the catch while both players move, so neither stops to throw or to receive.

- The passer may end his dribble and pass while still moving. A player who gathers the ball while progressing, or on the completion of a dribble, may take two steps in coming to a stop, passing or shooting. [FIBA Official Basketball Rules 2024, Article 25](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-v10.pdf)
- The receiver who catches in stride has the same two steps. Blue 2 uses them to come to a two-foot jump stop on the right block and goes up off both feet, the `jump-stop` gather of the stock dunk.
- The pass leads the cutter: it is aimed at the point the cutter's chest will reach, not where he is at the release.

## Camera

A broadcast's main game camera carries most of the live action. It stands high at center court and pans and zooms with the play. [Sports Video Group, Final Four 2018](https://www.sportsvideo.org/2018/03/31/live-from-final-four-camera-op-janis-murray-makes-history-taking-over-main-game-camera-position/) Court-tracking installations put such a camera at least 20 ft (6.1 m) up and 25 ft (7.6 m) off the sideline, aligned with center court. [PlaySight installation](https://playsight.com/basketball_play_installation/?amp=1) [Synergy Sports camera instructions](https://support.synergysports.com/support/solutions/articles/77000570456-camera-instructions-for-filming-games)

The film's camera keeps that height (6.5 m) and stands 5 m off the right sideline. It sits level with the space between the free-throw line and half court rather than at center court, so a half-court possession fills the frame. It pans, tilts and zooms like a game camera and never cuts during live play.

## The defender's reaction

White 1 faces the ball to deny the pass, so the backdoor cut starts behind him. Skilled defenders react to an attacker's change of direction faster than novices, but no earlier: they detect the cue no sooner, so they do not anticipate it. [Fujii et al. 2014, European Journal of Sport Science](https://lida.sport-iat.de/ta/Record/4031151?lng=en) No study found gives the delay in milliseconds for a cut behind the defender, so the film takes a provisional 0.6 s from the start of Blue 2's cut to White 1's first step after him. Defenders' response times also grow with the viewing angle of the cue. [Vater 2024, Scientific Reports](https://doaj.org/article/a760838f913f4978b7970bbb773bda26)
