import { mapImages } from '../mapImages';
import { makeCanvas } from '../canvasKit';

export interface DockArt {
    orbit: HTMLImageElement;
    hull: HTMLImageElement;
    props: HTMLImageElement;
}

const images = mapImages('station', ['orbit', 'hull', 'props'], ([orbit, hull, props]): DockArt => {
    if (props.width !== 1536 || props.height !== 1024) throw new Error('Invalid Orbital Dock prop sheet');
    return { orbit, hull, props };
});
export const loadDock = images.load;
export const dockArt = images.current;

const cells = {
    hatch: [0, 0, 512, 1024],
    lamp: [512, 0, 512, 512],
    fan: [1024, 0, 512, 512],
    cargo: [512, 512, 1024, 256],
    tug: [512, 768, 1024, 256],
} as const;

export const model = (art: DockArt, name: keyof typeof cells, w: number, h: number, shade = 0) => {
    const { ctx, canvas } = makeCanvas(w, h);
    ctx.imageSmoothingQuality = 'high';
    const [x, y, sw, sh] = cells[name];
    ctx.drawImage(art.props, x, y, sw, sh, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = shade;
    ctx.fillStyle = '#090f18';
    ctx.fillRect(0, 0, w, h);
    return canvas;
};
