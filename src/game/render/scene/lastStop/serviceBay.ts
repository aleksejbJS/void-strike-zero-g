import { glow } from '../canvasKit';
import { LastStopArt, paintMaterial } from './artAssets';

// Align each bay with the ceiling steps and keep the three open shafts unobstructed.
const bays = [
    { left: 287, right: 1472, top: 1346, feet: 1766 },
    { left: 1472, right: 2398, top: 1401, feet: 1800 },
    { left: 2398, right: 3366, top: 1408, feet: 1800 },
    { left: 3366, right: 4516, top: 1333, feet: 1743 },
];

// Stay clear of shaft ledges and ceiling overhangs.
export const vents = [
    { x: 505, y: 1401 }, { x: 1541, y: 1450 },
    { x: 2470, y: 1473 }, { x: 3452, y: 1382 },
];

export const paintBasement = (ctx: CanvasRenderingContext2D, art: LastStopArt) => {
    paintMaterial(ctx, art.materials.steel, 285, 1133, 4230, 675, 'rgba(8,15,28,.41)');
    for (const [index, { left, right, top, feet }] of bays.entries()) {
        const { tunnel } = art;
        // The outer edges of the source contain a shelf and a half vent.
        ctx.drawImage(tunnel, tunnel.width * .125, 0, tunnel.width * .806, tunnel.height,
            left, top, right - left, feet - top);
        // Number the bays in travel order so the repeated door becomes a landmark.
        const unit = (right - left) / .806;
        const height = feet - top;
        const labelX = left + unit * .275;
        const labelY = top + height * .727;
        ctx.fillStyle = '#171a1d';
        ctx.fillRect(labelX - 25, labelY - 18, 50, 36);
        ctx.strokeStyle = '#634838';
        ctx.strokeRect(labelX - 24, labelY - 17, 48, 34);
        ctx.fillStyle = '#c99f76';
        ctx.font = 'bold 25px Oswald, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(index + 7).padStart(2, '0'), labelX, labelY);
        // Hide the painted rotor behind a fixed housing even when its live rotor is offset.
        ctx.fillStyle = '#101b26';
        const start = left + (right - left) * .039;
        ctx.fillRect(start, top + 18, (right - left) * .073, 70);
        if (left === 287) {
            ctx.fillStyle = '#26323a';
            for (let i = 0; i < 7; i++) ctx.fillRect(start + 8, top + 26 + i * 8, 67, 4);
        }
        const shade = ctx.createLinearGradient(left, 0, right, 0);
        shade.addColorStop(0, '#060912ad');
        shade.addColorStop(.08, '#06091200');
        shade.addColorStop(.93, '#06091200');
        shade.addColorStop(1, '#060912bf');
        ctx.fillStyle = shade;
        ctx.fillRect(left, top, right - left, feet - top);
        ctx.fillStyle = '#101320';
        ctx.fillRect(left, top, 12, feet - top);
        ctx.fillStyle = '#504047';
        ctx.fillRect(left + 3, top, 2, feet - top);
    }
    for (const { x, y } of vents) {
        ctx.fillStyle = '#09121a';
        ctx.fillRect(x - 35, y - 34, 70, 68);
        ctx.strokeStyle = '#40515b';
        ctx.strokeRect(x - 34, y - 33, 68, 66);
        const beam = ctx.createRadialGradient(x, y, 0, x + 72, y + 93, 82);
        beam.addColorStop(0, '#67d6ff40');
        beam.addColorStop(1, '#5ccfff00');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(x - 15, y + 15);
        ctx.lineTo(x + 19, y - 10);
        ctx.lineTo(x + 192, y + 118);
        ctx.lineTo(x + 30, y + 196);
        ctx.fill();
        glow(ctx, x + 7, y + 22, 97, '#2084ae', .22);
    }
};
