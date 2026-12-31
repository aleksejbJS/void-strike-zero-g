// Poses a fighter's skeleton for one frame: the stance clip, then the stride and the aim, or the fall of its corpse. No drawing.

import { AnimationMixer, LoopOnce } from 'three';
import type { AnimationClip, Object3D } from 'three';
import type { FighterFrame } from '../fighter/fighterView';
import type { Joints } from '../../systems/ragdoll/lastPose';
import { aim } from './aim';
import { poseCorpseRig } from './corpseRig';
import { rigJoints } from './joints';
import { collectBones } from './rig';
import { stanceAt, stride } from './stride';

export type Basis = ReturnType<typeof stanceAt>;

export function createPoser(scene: Object3D, clip: AnimationClip) {
    const rig = collectBones(scene);
    const mixer = new AnimationMixer(scene);
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1).play();
    // Sequential draws share the mesh buffers. Restore local transforms even when two
    // fighters sample exactly the same time and the mixer skips constant tracks.
    const saved = Object.values(rig).map(b => ({
        b,
        p: b.position.clone(),
        q: b.quaternion.clone(),
    }));
    function sample(frame: number) {
        for (const { b, p, q } of saved) {
            b.position.copy(p);
            b.quaternion.copy(q);
        }
        action.paused = false;
        mixer.setTime((frame - 1) / 30);
        for (const { b, p, q } of saved) {
            p.copy(b.position);
            q.copy(b.quaternion);
        }
        scene.updateMatrixWorld(true);
    }
    function pose(f: FighterFrame, frame: number): Basis {
        sample(frame);
        const basis = stanceAt(frame);
        stride(rig, f, frame);
        aim(rig, f, basis);
        return basis;
    }
    return {
        rig,
        sample,
        pose,
        /** The pose of a corpse: the last living one (`f`, `frame`) with every bone turned onto the corpse's points. */
        corpse(f: FighterFrame, frame: number, target: Joints): Basis {
            const basis = pose(f, frame);
            poseCorpseRig(rig, target, () => rigJoints(rig, f, basis));
            return basis;
        },
        dispose() {
            mixer.stopAllAction();
            mixer.uncacheRoot(scene);
        },
    };
}
