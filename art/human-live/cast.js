import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { paintModel } from './ink.js';

const fighters = {
    human: ['Human', new URL('./Human.glb',import.meta.url)],
    female: ['Female Human', new URL('./roster/female.glb',import.meta.url)],
    robot: ['Robot', new URL('./roster/robot.glb',import.meta.url)],
    toxic: ['Toxic', new URL('./roster/toxic.glb',import.meta.url)],
    cat: ['Cat', new URL('./roster/cat.glb',import.meta.url)],
};
const choice = new URLSearchParams(location.search).get('fighter');
export const lineup = choice==='lineup';
const current = lineup || choice==='team' || Object.hasOwn(fighters,choice) ? choice : 'human';
const names = Object.keys(fighters);
export const team = current==='team';

export async function loadCast(scene) {
    for (const id of [...names,'team','lineup']) {
        const link = document.createElement('a');
        link.href = '?fighter='+id;
        link.textContent = fighters[id]?.[0] ?? (id==='team' ? 'Сравнить' : 'Весь состав');
        if (id===current) {
            link.setAttribute('aria-current','page');
            document.title = link.textContent+' · Void Strike';
        }
        document.querySelector('#cast').append(link);
    }
    const group = lineup ? names : team ? names.slice(1) : [current];
    const loader = new GLTFLoader();
    return Promise.all(group.map(async (id,index) => {
        const [name,url] = fighters[id];
        const {scene:root,animations} = await loader.loadAsync(url.href);
        const head = root.getObjectByName('Head');
        if (!head || !animations[0]) throw Error('Incomplete model '+name);
        paintModel(root);
        scene.add(root);
        if (lineup) {
            root.position.x = [-6.835,-3.796,-.758,2.337,6.168][index];
            root.rotation.y = -.354;
        }
        const mixer = new T.AnimationMixer(root);
        const action = mixer.clipAction(animations[0]);
        action.setLoop(T.LoopOnce,1);
        action.clampWhenFinished = true;
        action.play();
        return {
            root, head,
            seek(frame) {
                action.paused = false;
                mixer.setTime((frame-1)/30);
            },
        };
    }));
}

// Render one or four isolated viewports with the same orbit and animation clock.
export function renderCast(renderer,scene,camera,cast,portrait) {
    const {clientWidth:w,clientHeight:h} = renderer.domElement;
    if (!team) return renderer.render(scene,camera);
    const original = camera.position.clone();
    const ref = cast[0].head.getWorldPosition(new T.Vector3());
    renderer.setScissorTest(true);
    for (const [i,actor] of cast.entries()) {
        for (const item of cast) item.root.visible = item===actor;
        const x = (i%2)*w/2, y = i<2 ? h/2 : 0;
        renderer.setViewport(x,y,w/2,h/2);
        renderer.setScissor(x,y,w/2,h/2);
        if (portrait) {
            const delta = actor.head.getWorldPosition(new T.Vector3()).sub(ref);
            camera.position.copy(original).add(delta);
        }
        renderer.render(scene,camera);
    }
    camera.position.copy(original);
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,w,h);
}
