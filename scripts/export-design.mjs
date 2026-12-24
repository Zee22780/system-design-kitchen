import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync, renameSync, mkdtempSync, rmSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Marked} from 'marked';
import puppeteer from 'puppeteer-core';

const root = fileURLToPath(new URL('../', import.meta.url));
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const git = (...args) => execFileSync('git', ['-C',root,...args], {encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();

const roles = {
  gate: 'Enforced rule',
  store: 'Stored data',
  model: 'Model call',
  decision: 'Decision',
};

function renderDocument(markdown, tokens) {
  const sections = [];
  markdown.use({renderer: {
    heading(token) {
      const label = this.parser.parseInline(token.tokens);
      if (token.depth !== 2) return false;
      const id = 'section-' + (sections.length + 1);
      sections.push('<a href="#' + id + '">' + label + '</a>');
      return '<h2 id="' + id + '">' + label + '</h2>';
    }
  }});
  const content = markdown.parser(tokens);
  const navigation = sections.length ? '<nav aria-label="Design sections">' + sections.join('') + '</nav>' : '';
  return content.replace(/<h1>(.*?)<\/h1>\s*(<p>.*?<\/p>)?/s, (_, title, intro = '') => {
    const heading = title.replace(/ ([^ <]+)$/, ' <span>$1</span>');
    return '<header class="hero"><small>System Design Kitchen · Project design</small><h1>' +
      heading + '</h1>' + intro + '</header>' + navigation;
  }).replaceAll('<table>','<div class="table-wrap" tabindex="0"><table>').replaceAll('</table>','</table></div>');
}

async function run() {
  const [file, destination, ...extra] = process.argv.slice(2);
  if (!file || extra.length || !file.endsWith('.md')) throw Error('Usage: npm run export -- "designs/Project/project-design.md" [output-directory]');
  const input = realpathSync(file);
  const dir = path.dirname(input);
  const out = path.resolve(destination || dir);
  const base = path.basename(input);
  const htmlName = base.slice(0,-3)+'.html';
  const source = readFileSync(input,'utf8');
  const snapshots = new Map();
  let remote = process.env.KITCHEN_REPO_URL;
  if (!remote) { try { remote = git('remote','get-url','origin'); } catch {} }
  const github = remote?.replace(/^git@github.com:/,'https://github.com/').replace(/\.git$/,'').replace(/\/$/,'');
  function portable(href) {
    if (/^(https?:|mailto:|#)/i.test(href)) return href;
    if (/^[\w+.-]+:|^\/\//.test(href)) throw Error('Unsupported link: '+href);
    const [rel,fragment] = href.split('#');
    const target = path.resolve(dir,decodeURIComponent(rel));
    if (target===path.join(dir,htmlName)) return encodeURIComponent(htmlName)+(fragment?'#'+fragment:'');
    if (!existsSync(target) || !statSync(target).isFile()) throw Error('Missing local reference: '+href);
    const key = path.relative(root,realpathSync(target));
    if (key.startsWith('../') || !target.endsWith('.md')) throw Error('Expected a Markdown reference inside the kitchen: '+href);
    if (github && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(github)) {
      try {
        if (git('rev-parse','HEAD:'+key)===git('hash-object',target))
          return github+'/blob/'+git('rev-parse','HEAD')+'/'+key.split('/').map(encodeURIComponent).join('/')+(fragment?'#'+fragment:'');
      } catch { /* Uncommitted references travel with the design. */ }
    }
    if (fragment) throw Error('Commit this reference and configure KITCHEN_REPO_URL to preserve its section link: '+href);
    if (!snapshots.has(target)) snapshots.set(target,'reference-'+(snapshots.size+1));
    return encodeURIComponent(htmlName)+'#'+snapshots.get(target);
  }

  const markdown = new Marked();
  const tokens = markdown.lexer(source);
  const replacements = new Map();
  const diagrams = [];
  markdown.walkTokens(tokens,t=>{
    if (t.type==='link') {
      const href=portable(t.href);
      if (href!==t.href) {
        const old=t.raw;
        if (!old.includes(']('+t.href+')')) throw Error('Use an inline Markdown link for portable reference: '+old);
        replacements.set(old,old.replace(']('+t.href+')',']('+href+')'));
        t.href=href;
      }
    }
    if (t.type==='image') throw Error('Use an embedded Mermaid diagram for offline visuals.');
    if (t.type==='code' && t.lang==='mermaid') diagrams.push(t);
  });
  if (!diagrams.length) throw Error('Add a fenced Mermaid diagram before exporting.');
  const executablePath = [process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p && existsSync(p));
  if (!executablePath) throw Error('Set CHROME_PATH to the Chrome or Chromium executable.');
  const browser = await puppeteer.launch({executablePath,headless:true, args:['--disable-background-networking']});
  try {
    const page = await browser.newPage();
    await page.setOfflineMode(true);
    await page.addScriptTag({path:path.join(root,'node_modules/mermaid/dist/mermaid.min.js')});
    await page.evaluate(() => mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      flowchart: {htmlLabels: false, useMaxWidth: false, nodeSpacing: 26, rankSpacing: 44},
      themeVariables: {fontFamily: 'Arial, sans-serif'}
    }));
    for (const [index, diagram] of diagrams.entries()) {
      const {svg, classes} = await page.evaluate(async ({index, code}) => {
        const {svg} = await mermaid.render('diagram-' + index, code);
        const document = new DOMParser().parseFromString(svg, 'image/svg+xml');
        const classes = [...document.querySelectorAll('.node')].flatMap(node => [...node.classList]);
        return {svg, classes};
      }, {index, code: diagram.text});
      const legend = Object.entries(roles)
        .filter(([role]) => classes.includes(role))
        .map(([role, label]) => '<span class="' + role + '">' + label + '</span>').join('');
      const position = tokens.indexOf(diagram);
      const next = tokens.slice(position + 1).find(token => token.type !== 'space');
      const steps = position >= 0 && next?.type === 'list' && next.ordered;
      const caption = '<figcaption>System diagram</figcaption>';
      const key = legend ? '<div class="legend"><span>Component</span>' + legend + '</div>' : '';
      diagram.type = 'html';
      diagram.text = '<figure tabindex="0"><div class="walkthrough">' + caption + key +
        (steps ? markdown.parser([next]) : '') + '</div>' + svg + '</figure>';
      if (steps) tokens.splice(tokens.indexOf(next), 1);
    }
  } finally { await browser.close(); }
  let content = renderDocument(markdown, tokens);
  let appendix = snapshots.size ? '<h2>Referenced documents</h2>' : '';
  for (const [p,id] of snapshots) appendix+='<details id="'+id+'"><summary>'+escape(path.basename(p))+'</summary><pre>'+escape(readFileSync(p,'utf8'))+'</pre></details>';
  content+=appendix;
  const template=readFileSync(new URL('./design.html',import.meta.url),'utf8');
  const colors = readFileSync(path.join(root,'design-tokens.css'),'utf8');
  const html=template.replace('{{tokens}}',()=>colors).replace('{{title}}',()=>escape(tokens.find(t=>t.type==='heading')?.text||base)).replace('{{content}}',()=>content);
  let portableMd=source;
  for (const [before,after] of replacements) portableMd=portableMd.replaceAll(before,()=>after);
  if (appendix) portableMd+='\n\n'+appendix.replaceAll('\n','&#10;')+'\n';
  mkdirSync(out,{recursive:true});
  const stage=mkdtempSync(path.join(out,'.export-'));
  try {
    writeFileSync(path.join(stage,htmlName),html);
    if (realpathSync(out)!==dir) {
      writeFileSync(path.join(stage,base),portableMd);
      renameSync(path.join(stage,base),path.join(out,base));
    }
    renameSync(path.join(stage,htmlName),path.join(out,htmlName));
  } finally { rmSync(stage,{recursive:true,force:true}); }
  console.log(path.join(out,htmlName));
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});
