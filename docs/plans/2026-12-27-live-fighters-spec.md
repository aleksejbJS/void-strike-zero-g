# Live fighters in matches

Render Human, Female Human, Robot, Toxic and Cat from their own Blender exports
in the playable match. Use the existing build IDs for the local player, remote
players and bots. Keep physics, hit zones, aim rules, weapons, team assignments,
saved builds and network messages unchanged.

## Presentation

- Composite transparent live 3D renders into the existing Pixi player layer.
  Keep the original painted lighting, silhouette, visible team identification,
  floor contact, shadow, smoke, spawn shield, recoil, muzzle and jet effects.
- Drive the five independent skeletons from their authored standing, kneeling
  and prone poses, including the sliding packs. Add gait, airborne leg motion
  and arm aiming from the actual combat state. Use the held weapon art in
  place of the demonstration carbine. Keep the existing ragdoll on death.
- Share rendering work between visible fighters. Load models on demand, release
  match resources on exit and retain the original renderer during loading or
  failures. Keep the source models and their customization slots intact.

## Verification

Check all five bodies in the game with bots, both facing directions, movement,
aim, stance changes and weapon effects. Inspect real match screenshots and
exercise exit and restart. Check build, types and targeted tests. Record
remaining visual differences and limitations for the next art pass.
