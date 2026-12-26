import { glow } from '../canvasKit';
import { LastStopArt, paintMaterial, paintProp, paintWear } from './artAssets';
import { paintBasement } from './serviceBay';
import { paintWorkshopEave } from './roundedDetails';

const fill = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
};

const frame = (ctx: CanvasRenderingContext2D, x: number, top: number, w: number, feet: number, material: string) => {
    const shade = ctx.createLinearGradient(0, top, 0, feet);
    shade.addColorStop(0, 'rgba(9,11,17,0.72)');
    shade.addColorStop(0.55, 'rgba(23,20,27,0.24)');
    shade.addColorStop(1, 'rgba(19,17,22,0.63)');
    ctx.fillStyle = shade;
    ctx.fillRect(x, top, w, feet - top);
    for (const side of [x, x + w - 13]) {
        fill(ctx, material, side, top, 13, feet - top);
        fill(ctx, 'rgba(231,165,111,0.18)', side + 2, top, 2, feet - top);
    }
    fill(ctx, material, x, feet - 11, w, 11);
    fill(ctx, 'rgba(227,169,119,0.12)', x, feet - 10, w, 2);
};

const sign = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, wording: string) => {
    ctx.fillStyle = '#2c2529';
    ctx.beginPath(); ctx.roundRect(x + 2, y + 4, w, h, 6); ctx.fill();
    ctx.fillStyle = '#823b35';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill();
    ctx.strokeStyle = '#c08f66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 3); ctx.stroke();
    ctx.fillStyle = '#ead2a4';
    ctx.font = `bold ${Math.floor(h * 0.66)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(wording, x + w / 2, y + h * 0.55, w - 22);
    paintWear(ctx, x + 7, y + 2, w - 15, x);
    for (const bolt of [x + 8, x + w - 8]) fill(ctx, '#542f30', bolt - 1, y + h / 2 - 1, 3, 3);
};

const lamp = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    glow(ctx, x, y + 11, radius, '#eda264', 0.28);
    fill(ctx, '#34272a', x - 13, y - 5, 26, 6);
    fill(ctx, '#d8a668', x - 8, y + 1, 16, 3);
};

const beam = (ctx: CanvasRenderingContext2D, x: number, y: number, endX: number, endY: number, width: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(endY - y, endX - x));
    const length = Math.hypot(endX - x, endY - y);
    const edge = -width / 2;
    fill(ctx, '#191321', 0, edge, length, width);
    fill(ctx, '#724336', 0, edge + 1, length, 2);
    fill(ctx, '#ffb060', 0, edge + 1, length, .8);
    fill(ctx, '#382530', 0, edge + 4, length, width - 6);
    for (let u = 8; u < length; u += 39) {
        fill(ctx, '#130f16', u, -1, 4, 4);
        fill(ctx, '#ab6e48', u, -1, 3, 1.5);
    }
    ctx.restore();
};

const garage = (ctx: CanvasRenderingContext2D, art: LastStopArt, x: number, y: number, w: number, h: number) => {
    const { facade } = art;
    ctx.drawImage(facade, 0, facade.height / 2, facade.width, facade.height / 2, x, y, w, h);
    fill(ctx, 'rgba(13,16,30,.20)', x, y, w, h);
};

const storefront = (ctx: CanvasRenderingContext2D, art: LastStopArt) => {
    const floor = 1133;
    for (const x of [46, 598, 1370]) {
        beam(ctx, x, 618, x, floor, 17);
        beam(ctx, x, 671, x + (x === 1370 ? -96 : 96), 618, 11);
    }
    fill(ctx, '#34292d', 65, 669, 530, 12);
    fill(ctx, '#34292d', 65, 805, 530, 12);
    fill(ctx, '#65463b', 65, 804, 530, 3);
    for (const [x, endX] of [[70, 184], [184, 298], [298, 412], [412, 526]]) {
        beam(ctx, x, 807, endX, 673, 10);
        beam(ctx, x, 673, endX, 807, 7);
    }
    const { facade } = art;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(54, 875, 540, 258, [16, 16, 0, 0]); ctx.clip();
    ctx.drawImage(facade, 0, 0, facade.width, facade.height * .495, 54, 875, 540, 258);
    ctx.restore();
    sign(ctx, 115, 850, 211, 44, 'LAST STOP');
    sign(ctx, 340, 864, 100, 29, 'FUEL');
    for (const x of [823, 1136]) lamp(ctx, x, 631, 112);
};

const pumpHouse = (ctx: CanvasRenderingContext2D, art: LastStopArt) => {
    const y = 1190;
    paintMaterial(ctx, art.materials.brick, 1875, 681, 985, y - 681, 'rgba(32,24,34,0.55)');
    frame(ctx, 1875, 681, 985, y, '#48323a');
    for (const top of [745, 917]) {
        fill(ctx, '#393036', 1890, top, 953, 9);
        fill(ctx, '#664c47', 1890, top, 953, 2);
    }
    sign(ctx, 2075, 709, 192, 39, 'PUMP HOUSE');
    for (const x of [1965, 2311, 2663]) {
        ctx.drawImage(art.facade, 383, 258, 320, 176, x - 65, 795, 130, 73);
        lamp(ctx, x + 34, 965, 115);
    }
    garage(ctx, art, 2085, 930, 522, 260);
    for (const x of [1999, 2708]) paintProp(ctx, art.props.door, x, y - 10, 108);
    for (const x of [2069, 2610]) beam(ctx, x, 749, x, y - 12, 12);
};

const workshop = (ctx: CanvasRenderingContext2D, art: LastStopArt) => {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(3650, 533); ctx.lineTo(4550, 248); ctx.lineTo(4800, 248);
    ctx.lineTo(4800, 1133); ctx.lineTo(3650, 1151); ctx.closePath(); ctx.clip();
    paintMaterial(ctx, art.materials.steel, 3650, 244, 1150, 907, 'rgba(34,29,38,0.46)');
    frame(ctx, 3650, 244, 1150, 1151, '#422f33');
    for (const y of [580, 776, 906]) {
        fill(ctx, '#413136', 3650, y, 1150, 14);
        fill(ctx, '#6a4a43', 3650, y + 2, 1150, 2);
    }
    for (const x of [3730, 4130, 4540, 4790]) {
        beam(ctx, x, 400, x, 1150, 15);
        beam(ctx, x, 853, x + 54, 785, 10);
    }
    sign(ctx, 3812, 600, 174, 42, 'SERVICE');
    for (const x of [3750, 4300]) garage(ctx, art, x, 880, 480, 269);
    for (const x of [3840, 4240, 4630]) {
        ctx.drawImage(art.facade, 782, 258, 280, 176, x - 60, 683, 120, 76);
        lamp(ctx, x, 820, 116);
    }
    paintProp(ctx, art.props.generator, 4679, 1126, 66, 104);
    ctx.restore();
    paintWorkshopEave(ctx);
};

export const paintArchitecture = (ctx: CanvasRenderingContext2D, art: LastStopArt) => {
    paintBasement(ctx, art);
    storefront(ctx, art);
    pumpHouse(ctx, art);
    workshop(ctx, art);
};
