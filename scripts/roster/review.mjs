import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const mode = process.argv[2] ?? 'review';
const clip = mode === 'clip';
const dir = resolve(clip ? '/private/tmp/vscrew' : 'art/human-live/roster');
await mkdir(dir,{recursive:true});
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
const errors = [];
try {
    const page = await browser.newPage({viewport:{width:1360,height:1040}});
    page.on('pageerror',err => errors.push(err.message));
    page.on('console',msg => {if(msg.type()==='error') errors.push(msg.text());});
    const shot = name => page.screenshot({path:resolve(dir,name+'.png')});
    const pose = async frame => page.locator('#frame').evaluate((node,t) => {
        node.value = t;
        node.dispatchEvent(new Event('input'));
    },frame);
    const ready = async () => {
        await page.locator('#status').waitFor({state:'hidden',timeout:25000});
        if (errors.length) throw Error(errors.join('\n'));
    };
    if (!clip) {
        await page.setViewportSize({width:2028,height:752});
        await page.goto('http://127.0.0.1:3041/?fighter=lineup');
        await ready();
        await page.addStyleTag({content:'header{display:none}body{display:block}main{height:100vh}'});
        await shot('Lineup');
        if (mode==='lineup') {
            await browser.close();
            process.exit(0);
        }
        await page.setViewportSize({width:1360,height:1040});
    }
    await page.goto('http://127.0.0.1:3041/?fighter=team');
    await ready();
    await page.addStyleTag({content:'header,footer{display:none}body{display:block}main{height:100vh}'});
    if (clip) {
        for (let frame=1;frame<=238;frame++) {
            const jpeg = await page.evaluate(t => {
                const input = document.getElementById('frame');
                input.value = t;
                input.dispatchEvent(new Event('input'));
                const canvas = document.querySelector('canvas');
                const still = document.createElement('canvas');
                still.width = canvas.width;
                still.height = canvas.height;
                const ctx = still.getContext('2d');
                const light = ctx.createRadialGradient(680,520,24,680,520,812);
                light.addColorStop(0,'#234452');
                light.addColorStop(1,'#09161e');
                ctx.fillStyle = light;
                ctx.fillRect(0,0,still.width,still.height);
                ctx.drawImage(canvas,0,0);
                return still.toDataURL('image/jpeg',.97).split(',')[1];
            },frame);
            await writeFile(resolve(dir,frame+'.jpg'),Buffer.from(jpeg,'base64'));
            if (frame%30===0) console.log('frame',frame);
        }
    } else {
        for (const [t,name] of [[1,'Stand'],[44,'Kneel'],[105,'Prone']]) {
            await pose(t);
            await shot(name);
        }
        await pose(1);
        await page.locator('#portrait').evaluate(el=>el.click());
        await shot('Faces');
        await page.mouse.move(450,380);
        await page.mouse.down();
        await page.mouse.move(365,398,{steps:5});
        await page.mouse.up();
        await shot('Angle');
        await page.setViewportSize({width:390,height:820});
        for (const id of ['human','female','robot','toxic','cat','team']) {
            await page.goto('http://127.0.0.1:3041/?fighter='+id);
            await ready();
            await page.locator('#play').click();
            await page.waitForFunction(()=>Number(document.querySelector('output').value)>4);
            await page.getByText('Лёжа').click();
            await page.getByText('Портрет').click();
            await page.getByText('Вид сбоку').click();
            await page.getByText('Стойка').click();
            if (await page.evaluate(()=>document.body.scrollWidth>innerWidth)) throw Error('Overflow '+id);
            if (id==='cat') await shot('Mobile');
        }
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log('Ready',mode);
} catch (error) {
    console.error(errors.slice(0,4));
    throw error;
} finally {
    await browser.close();
}
