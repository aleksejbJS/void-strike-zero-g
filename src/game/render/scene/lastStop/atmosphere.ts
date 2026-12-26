import { LAST_STOP_WIDTH } from '../../../data/lastStop/layout';
import { rnd } from '../canvasKit';

export const SKY_HEIGHT = 1150;
export const VALLEY_TOP = 900;

// Blend into the night sky above the roof without stretching the high clouds.
export const paintSky = (ctx: CanvasRenderingContext2D, sky: HTMLImageElement, width: number) => {
    const top = ctx.createLinearGradient(0, 0, 0, 508);
    top.addColorStop(0, '#13172f');
    top.addColorStop(.64, '#262450');
    top.addColorStop(.71, '#2b2c60');
    top.addColorStop(1, '#29204b00');
    ctx.drawImage(sky, 0, 350, width, SKY_HEIGHT - 350);
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, width, 508);
    const random = rnd(1248);
    for (let i = 0; i < 245; i++) {
        const y = random() * 380;
        ctx.fillStyle = `rgba(255,230,202,${(1-y/380) * random() * .8})`;
        ctx.fillRect(random() * width, y, 1.6, 1.6);
    }
};

const tower = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = ctx.strokeStyle = '#584259';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, -86); ctx.lineTo(0, -94); ctx.lineTo(20, -86);
    ctx.lineTo(16, -86); ctx.lineTo(16, -61); ctx.lineTo(-16, -61); ctx.lineTo(-16, -86);
    ctx.fill();
    for (const sign of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sign * 12, -62); ctx.lineTo(sign * 18, 0);
        ctx.moveTo(sign * 12, -58); ctx.lineTo(-sign * 16, -14); ctx.stroke();
    }
    ctx.fillRect(-18, -62, 36, 3);
    ctx.fillRect(-16, -35, 32, 2);
    ctx.fillStyle = '#cc7571';
    ctx.fillRect(-15, -85, 2, 22);
    ctx.restore();
};

export const paintValley = (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.globalAlpha = .76;
    for (const x of [1560, 2900, 4020]) tower(ctx, x, 1073);
    ctx.fillStyle = ctx.strokeStyle = '#40334a';
    ctx.lineWidth = 1.5;
    for (let x = -280; x < LAST_STOP_WIDTH; x += 560) {
        ctx.fillRect(x - 2, 953, 5, 147);
        ctx.fillRect(x - 20, 961, 40, 4);
        ctx.fillRect(x - 14, 976, 28, 3);
        for (const d of [-15, 15]) {
            ctx.fillRect(x + d, 955, 3, 8);
            ctx.beginPath(); ctx.moveTo(x + d, 957);
            ctx.quadraticCurveTo(x + d + 280, 1030 + d, x + d + 560, 957); ctx.stroke();
        }
    }
    const r = rnd(88);
    for (let i = 0; i < 375; i++) {
        const x = r() * LAST_STOP_WIDTH, y = 1062 + r() * 85;
        ctx.fillStyle = y < 1090 ? '#37294044' : '#30213855';
        ctx.beginPath(); ctx.ellipse(x, y, 1 + r() * 16, .5 + r() * 2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
};

// The layer always covers both camera limits, including a view wider than the whole map.
export const layerFrame = (cameraX: number, viewWidth: number, depth: number, minWidth: number) => {
    const view = Math.min(LAST_STOP_WIDTH, viewWidth);
    const width = Math.max(minWidth, view + (LAST_STOP_WIDTH - view) * depth);
    const x = (cameraX - view / 2) * (1 - depth);
    return { x, width };
};
