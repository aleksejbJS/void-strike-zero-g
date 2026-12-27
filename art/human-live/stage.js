import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadCast, renderCast, team, lineup } from './cast.js';

const byId = name => document.getElementById(name);
const canvas = document.querySelector('canvas');
const slider = byId('frame');
const output = document.querySelector('output');

async function start() {
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-4,4,3,-3,.02,100);
    const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    const orbit = new OrbitControls(camera,canvas);
    orbit.minZoom = .65;
    orbit.maxZoom = 4;
    orbit.target.set(.37,2.25,0);
    camera.position.set(1.65,2.93,13);
    if (lineup) {
        document.body.classList.add('lineup');
        orbit.enabled = false;
        orbit.target.set(0,2.29,0);
        camera.position.set(0,3.54,13);
    }
    orbit.update();
    orbit.saveState();

    const cast = await loadCast(scene);
    let portrait = false;

    const ground = new T.Mesh(new T.PlaneGeometry(200,48),
        new T.MeshBasicMaterial({color:0x0e1e27,side:T.DoubleSide}));
    ground.rotation.x = -Math.PI/2;
    ground.position.y = -.01;
    scene.add(ground);
    const shadow = new T.Mesh(new T.PlaneGeometry(6.6,3.4),new T.ShaderMaterial({
        transparent:true,depthWrite:false,
        vertexShader:`varying vec2 v; void main(){v=uv*2.-1.;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v; void main(){
            gl_FragColor=vec4(.002,.006,.008,.88*(1.-smoothstep(.2,.94,length(v))));}`,
    }));
    shadow.rotation.x = -Math.PI/2;
    if (lineup) {
        ground.visible = false;
        for (const actor of cast) {
            const contact = shadow.clone();
            contact.position.x = actor.root.position.x;
            contact.scale.set(.667,.78,1);
            scene.add(contact);
        }
    } else scene.add(shadow);

    let playing = false, frame = 1, speed = 1, last = performance.now();
    const draw = () => renderCast(renderer,scene,camera,cast,portrait);
    function size() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w,h,false);
        const scale = lineup ? Math.max(5.62/h,16.9/w)*.5 : Math.max((team ? 5.53 : 5.4)/h,6.45/w)*.5;
        camera.left = -w*scale;
        camera.right = w*scale;
        camera.bottom = -h*scale;
        camera.top = h*scale;
        camera.updateProjectionMatrix();
        draw();
    }
    const head = cast[0].head;
    const anchor = new T.Vector3();
    function centerHead() {
        head.getWorldPosition(anchor);
        anchor.y += .298;
        anchor.x -= .055;
        camera.position.add(anchor).sub(orbit.target);
        orbit.target.copy(anchor);
    }
    function seek(value) {
        frame = value;
        for (const actor of cast) actor.seek(frame);
        if (portrait) centerHead();
        output.value = String(Math.round(frame)).padStart(3,'0');
        slider.value = Math.round(frame);
        draw();
    }
    function playback(on) {
        playing = on;
        byId('play').textContent = on ? 'Пауза' : 'Пуск';
    }
    function tick(time) {
        if (playing) seek(1+(frame-1+Math.min(time-last,100)*.03*speed)%237);
        last = time;
        requestAnimationFrame(tick);
    }
    byId('play').onclick = () => playback(!playing);
    byId('speed').onclick = () => {
        speed = speed===1 ? .25 : 1;
        byId('speed').textContent = speed+'×';
    };
    byId('portrait').onclick = () => {
        orbit.reset();
        portrait = true;
        centerHead();
        camera.zoom = team ? 2.23 : 2.46;
        camera.updateProjectionMatrix();
        orbit.update();
        draw();
    };
    byId('reset').onclick = () => {
        portrait = false;
        orbit.reset();
        orbit.update();
        draw();
    };
    slider.oninput = () => {playback(false); seek(Number(slider.value));};
    for (const button of document.querySelectorAll('[data-frame]')) {
        button.onclick = () => { playback(false); seek(Number(button.dataset.frame)); };
    }
    orbit.addEventListener('change',draw);
    new ResizeObserver(size).observe(canvas);
    size();
    seek(1);
    byId('status').hidden = true;
    if (!lineup) requestAnimationFrame(tick);
}
start().catch(error => {
    console.error(error);
    byId('status').textContent = 'Ошибка загрузки. Проверь WebGL и файлы моделей.';
});
