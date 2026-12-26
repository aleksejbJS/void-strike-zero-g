import { makeCanvas, overlayNoise } from '../canvasKit';
import { mapImages } from '../mapImages';

export interface MineArt {
    cavern: HTMLImageElement;
    strata: HTMLImageElement;
    portal: HTMLImageElement;
    props: HTMLImageElement;
}

export const shaftImages = mapImages('tunnels', ['cavern', 'strata', 'props', 'portal'], ([cavern, strata, props, portal]): MineArt => {
    if (props.width !== 1536 || props.height !== 1024 || strata.width !== strata.height) {
        throw new Error('Unexpected Shaft 07 sprite sheet dimensions');
    }
    return { cavern, strata, props, portal };
});

const cells = {
    rotor: [0, 0, 1024, 1024],
    cart: [1024, 0, 512, 320],
    lantern: [1024, 320, 192, 320],
    car: [1216, 320, 320, 320],
    pendant: [1024, 640, 512, 384],
} as const;

export const model = (art: MineArt, name: keyof typeof cells, w: number, h: number) => {
    const { ctx, canvas } = makeCanvas(w, h);
    ctx.imageSmoothingQuality = 'high';
    const [x, y, sw, sh] = cells[name];
    ctx.drawImage(art.props, x, y, sw, sh, 0, 0, w, h);
    if (name === 'rotor' || name === 'cart') {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = .23;
        const size = art.strata.width / 2 - 4;
        ctx.drawImage(art.strata, 0, 0, size, size, 0, 0, w, h);
        ctx.globalAlpha = 1;
        overlayNoise(ctx, 5, 59, .46);
    }
    return canvas;
};
