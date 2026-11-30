// One fixed physics tick of an offline match. Matter.js only resolves collisions; the force
// pipeline (updatePhysics) owns gravity, input, jetpack, grapple, friction and speed caps.

import type { GameState, Team, Vector2 } from '../../types';
import { FIXED_STEP_MS } from '../systems/fixedStep';
import { updatePhysics } from '../systems/physics';
import type { MatterPhysicsEngine } from '../physics/MatterEngine';
import type { RangeLoop } from '../range/rangeLoop';
import { toView, Viewport } from '../render/viewport';
import type { MatchInput } from './inputController';

const MAX_SPEED_X = 15;

export interface OfflineStepDeps {
    physics: MatterPhysicsEngine;
    input: MatchInput;
    range: RangeLoop;
    spawn(team: Team): Vector2;
}

export const stepOffline = (state: GameState, view: Viewport, d: OfflineStepDeps): void => {
    const { physics, input } = d;
    // 1. Step Matter (uses velocity from previous frame)
    physics.step(FIXED_STEP_MS);
    // 2. Read latest pos/vel/isGrounded from this step
    physics.syncGameState(state);
    d.range.beforePhysics(state, 'player', Date.now()); // test range only
    // 3. Force Pipeline (gravity, inputs, jetpack, grapple, friction, caps)
    updatePhysics(state, input.keys.current, toView(input.mouse.current, view), input.hook.current, input.fire.current,
        view.w, view.h, d.spawn, 'player');
    d.range.afterPhysics(state, Date.now()); // test range: fixed camera, damage log
    // 4. Push updated velocities to Matter for next step
    physics.syncFromGameState(state);
    // 5. Speed clamp
    state.players.forEach(player => {
        const body = physics.bodies.get(player.id);
        if (!body) return;
        if (body.velocity.x > MAX_SPEED_X) physics.setVelocity(player.id, { x: MAX_SPEED_X, y: body.velocity.y });
        if (body.velocity.x < -MAX_SPEED_X) physics.setVelocity(player.id, { x: -MAX_SPEED_X, y: body.velocity.y });
    });
};
