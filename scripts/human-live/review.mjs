import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const folder = resolve(process.argv[2] || 'art/human-live/review');
await mkdir(folder,{recursive:true});
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
const errors = [];
try {
    const page = await browser.newPage({viewport:{width:980,height:940}});
    page.on('pageerror',err => errors.push(err.message));
    page.on('console',msg => {if(msg.type()==='error') errors.push(msg.text());});
    await page.goto('http://127.0.0.1:3041/');
    await page.locator('#status').waitFor({state:'hidden',timeout:12000});
    const frames = process.argv[3]==='clip'
        ? Array.from({length:238},(_,i)=>i+1)
        : process.argv.slice(3).map(Number);
    for (const frame of frames.length ? frames : [1,44,105]) {
        await page.locator('#frame').evaluate((node,value) => {
            node.value = value;
            node.dispatchEvent(new Event('input'));
        },frame);
        await page.locator('canvas').screenshot({path:resolve(folder,frame+'.png')});
    }
    await page.getByText('Стойка').click();
    await page.locator('#play').click();
    await page.waitForFunction(()=>Number(document.querySelector('output').value)>4);
    await page.locator('#play').click();
    await page.getByText('Стойка').click();
    await page.getByText('Портрет').click();
    await page.locator('canvas').screenshot({path:resolve(folder,'portrait.png')});
    await page.mouse.move(380,460);
    await page.mouse.down();
    await page.mouse.move(321,476,{steps:5});
    await page.mouse.up();
    await page.locator('canvas').screenshot({path:resolve(folder,'three-quarter.png')});
    await page.getByText('Вид сбоку').click();
    await page.getByText('Лёжа').click();
    await page.mouse.move(380,460);
    await page.mouse.down();
    await page.mouse.move(290,488,{steps:5});
    await page.mouse.up();
    await page.locator('canvas').screenshot({path:resolve(folder,'angle.png')});
    await page.getByText('Вид сбоку').click();
    // Check readability with the WebGL canvas actually rendered at gameplay size.
    await page.getByText('Стойка').click();
    const sheet = await page.addStyleTag({content:'main {width:160px;height:86px;align-self:center;justify-self:center;}'});
    await page.waitForFunction(()=>document.querySelector('canvas').height===86);
    await page.locator('canvas').screenshot({path:resolve(folder,'match-scale.png')});
    await sheet.evaluate(style=>style.remove());
    await page.getByText('Лёжа').click();
    await page.setViewportSize({width:390,height:820});
    await page.screenshot({path:resolve(folder,'phone.png')});
    if (errors.length) throw Error(errors.join('\n'));
} finally {
    await browser.close();
}
