# Combat sound

[Listen to the stereo mix](Spatial-combat.wav) · [MP3](Spatial-combat.mp3)

This 18-second listening sequence uses the game mixer in Chromium with scripted
events. The first burst is on the left. The shotgun is on the right, then
farther away. The local burst and reload are centred. The second half includes
the tunnel reflections, moving saw and flame, and a rocket and blast.

## Sources

Original effects generated with Sound for this project, edited and layered
in [pack.py](pack.py). The six source reels are stored locally under
`originals.local`. Only the packed mono WAV ships with the game.

| Reel | Material |
| --- | --- |
| 1 | Pump mechanism, shotgun body, explosion |
| 2 | Two rifle reports |
| 3 | Rocket, grenade launcher, railgun and plasma |
| 4 | Chainsaw, flame jet and magazine change |
| 5 | Metal and concrete impacts, debris, glass, brass |
| 6 | Wood and compressed gas |

Run `python3 art/sound/pack.py` from the repository root with ffmpeg and the
six local source WAVs available. Check in both outputs together, the WAV in
`public/assets/sound` and the generated frame offsets in `src/game/sound/clips.ts`.
The original reels are optional for playing, building and testing the game.

## Playback checks

- Open `/#range` and use number keys 1 through 9. Hold 8 and 9 beyond three
  seconds each to cross the loop seams. Check release, mute and match exit.
- In a bot match, compare left and right sources, shots behind platforms,
  and nearby and distant blasts. Compare Tunnels with an open map.
- Run `npm test -- src/game/sound` for the bank, shot events, panning,
  attenuation, continuous sources and grouped pellet impacts.
- Older hosts may omit coordinates. Their sounds play in the centre.
  Use the updated host and clients for positional multiplayer audio.
