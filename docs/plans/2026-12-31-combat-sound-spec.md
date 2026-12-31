# Realistic combat sound

## Listening target

Identify a weapon from its attack and decay during an eight-player fight.
Keep the mix comfortable at the existing effects volume. Preserve music,
match timing, weapon balance and mute controls.

## First audition

Use the actual 100 ms machine gun interval. Alternate distinct reports,
leave space for a single heavy shotgun blast with mechanical action, then
play an explosion with a longer low-frequency decay. Use original effects
from Sound. Check the mix for clicks, clipping and excess leading silence.

## Proposed integration

- Give rifle fire, shotgun, plasma, railgun, rocket, grenade and smoke
  launchers distinct attacks. Emit one report per trigger pull, including
  the railgun. Sustain the chainsaw and flamethrower while firing.
- Align the magazine change with the one-second reload. Distinguish cover
  impacts, hits on fighters and explosions. Limit overlapping hits from
  one shotgun blast. Keep score cues clear.
- Load local clips at match preparation. Keep the game responsive on audio
  failure, while muted and before browser audio unlock.
- With positional mixing selected, use the listener and source positions
  for stereo direction and distance loss. Keep older events and spectator
  playback compatible when positions are missing.

## Checks

Audition individual sounds and rapid bursts. Check near and far sources,
left and right, level under simultaneous fire, reload timing, match exit,
mute and resume. Verify event delivery for local play and multiplayer.
