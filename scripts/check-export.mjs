import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, realpathSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import puppeteer from 'puppeteer-core';

const temp = realpathSync(mkdtempSync(path.join(tmpdir(),'kitchen-export-')));
const input = path.join(temp,'example.md');
const out = path.join(temp,'portable');
const output = path.join(out,'example.html');
const booking = readFileSync('designs/Appointment Booking/appointment-booking-design.md','utf8');
const ref = path.relative(temp,path.resolve('PRINCIPLES.md'));
const render = () => execFileSync(process.execPath,['scripts/export-design.mjs',input,out],{encoding:'utf8',stdio:'pipe',env:{...process.env,KITCHEN_REPO_URL:'offline'}});

try {
  writeFileSync(input,booking+'\n[Design principles]('+ref+')\n');
  render();
  assert.match(readFileSync(output,'utf8'),/<svg/);
  writeFileSync(input,readFileSync(input,'utf8').replaceAll('Booking service','Reservation service'));
  render();
  const md = readFileSync(path.join(out,'example.md'),'utf8');
  assert.match(md,/Reservation service/);
  assert.match(md,/example.html#reference-1/);
  execFileSync(process.execPath,['scripts/export-design.mjs',path.join(out,'example.md')]);
  const browser = await puppeteer.launch({executablePath:process.env.CHROME_PATH,channel:'chrome',headless:true});
  try {
    const page = await browser.newPage();
    await page.setOfflineMode(true);
    for (const width of [375,390,1008,1180]) {
      await page.setViewport({width,height:850});
      await page.emulateMediaFeatures([{name:'prefers-color-scheme', value: width === 375 ? 'dark' : 'light'}]);
      await page.goto(pathToFileURL(output).href);
      const result = await page.evaluate(() => {
        const figures = [...document.querySelectorAll('figure')];
        const labels = [...document.querySelectorAll('svg .edgeLabel rect.background')];
        return {
          diagram: figures[0].querySelector('svg')?.textContent,
          race: figures[1]?.querySelector('svg')?.textContent,
          clipped: figures.some(figure => figure.scrollWidth > figure.clientWidth),
          labels: labels.map(label => {
            const background = getComputedStyle(label);
            return background.opacity === '1' && background.fillOpacity === '1' &&
              background.fill === getComputedStyle(label.closest('figure')).backgroundColor;
          }),
          overflow: document.documentElement.scrollWidth > innerWidth,
          edges: figures.map(figure => figure.querySelectorAll('.flowchart-link').length),
          reference: document.querySelector('details#reference-1 pre')?.textContent,
          steps: figures.map(figure => figure.querySelectorAll('.walkthrough li').length),
          sections: [...document.querySelectorAll('nav a')].map(link => document.querySelector(link.hash)?.textContent),
          header: getComputedStyle(document.querySelector('.hero')).backgroundColor,
          nodeLabel: getComputedStyle(document.querySelector('svg .nodeLabel p')).color,
          ink: getComputedStyle(document.body).color,
          gate: getComputedStyle(document.querySelector('svg .node.gate rect')).stroke,
          store: getComputedStyle(document.querySelector('svg .node.store path')).stroke,
        };
      });
      assert.match(result.diagram,/Reservation service/);
      assert.doesNotMatch(result.diagram,/Booking service/);
      assert.match(result.race,/Unique slot ID/);
      assert.deepEqual(result.edges,[5,4]);
      assert.deepEqual(result.steps,[4,4]);
      assert.ok(result.sections.includes('Verification plan'));
      assert.ok(result.sections.every(Boolean));
      assert.equal(result.header,'rgb(29, 39, 102)');
      assert.notEqual(result.gate,result.store);
      assert.equal(result.nodeLabel,result.ink,'Nodes should follow the page text color in both themes');
      assert.equal(result.overflow,false);
      assert.equal(result.clipped,false,'Both booking diagrams must fit the reader’s screen');
      assert.equal(result.labels.length,9);
      assert.ok(result.labels.every(Boolean),'Labels need an opaque panel matching the diagram background');
      assert.match(result.reference,/Rule Zero/i);
    }
  } finally {await browser.close();}
  const valid = readFileSync(output,'utf8');
  writeFileSync(input,booking+'\n[Missing](absent.md)\n');
  assert.throws(render,/Missing local reference/);
  writeFileSync(input,booking.replace('flowchart TD','not a Mermaid diagram'));
  assert.throws(render);
  assert.equal(readFileSync(output,'utf8'),valid);
  console.log('Passed offline layout, diagram regeneration, portable reference and invalid-input checks.');
} finally {rmSync(temp,{recursive:true,force:true});}
