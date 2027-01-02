import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Static integrity checks only. Run `node --check main.js` and browser checks too.
const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const errors = [];
const documents = new Map();
const references = [];
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const label = file => path.relative(root, file).split(path.sep).join('/');
const fail = (file, message) => errors.push(`${label(file)}: ${message}`);
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, name) => {
  if (name.startsWith('#')) {
    const number = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : entity;
  }
  return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' }[name.toLowerCase()];
});

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else files.push(file);
  }
  return files;
}

function attributes(source, file) {
  const found = new Map();
  const pattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of source.matchAll(pattern)) {
    const key = match[1].toLowerCase();
    if (found.has(key)) fail(file, `duplicate attribute ${key}`);
    found.set(key, decode(match[2] ?? match[3] ?? match[4] ?? ''));
  }
  return found;
}

function cssReferences(source, file) {
  const clean = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const pattern = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)'"]+))\s*\)/gi;
  for (const match of clean.matchAll(pattern)) {
    references.push({ file, value: decode(match[1] ?? match[2] ?? match[3]), kind: 'url' });
  }
}

function parseMarkup(source, file, xml = false) {
  const ids = new Set();
  const tags = [];
  const stack = [];
  const clean = source.replace(/<!--[^]*?-->/g, '').replace(/(<script\b[^>]*>)[^]*?(<\/script\s*>)/gi, '$1$2');
  const token = /<\/?([A-Za-z][\w:.-]*)\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>/g;
  for (const match of clean.matchAll(token)) {
    const original = match[1];
    const name = xml ? original : original.toLowerCase();
    if (match[0].startsWith('</')) {
      const last = stack.pop();
      if (last !== name) fail(file, `closing </${name}> does not match ${last ? `<${last}>` : 'an open element'}`);
      continue;
    }
    const attrs = attributes(match[2].replace(/\/\s*$/, ''), file);
    tags.push({ name, attrs });
    if (attrs.has('id')) {
      const id = attrs.get('id');
      if (!id || /\s/.test(id)) fail(file, `invalid id ${JSON.stringify(id)}`);
      if (ids.has(id)) fail(file, `duplicate id ${JSON.stringify(id)}`);
      ids.add(id);
    }
    for (const key of ['href', 'xlink:href', 'src', 'poster', 'data-phone']) {
      if (attrs.has(key)) references.push({ file, value: attrs.get(key), kind: key });
    }
    if (attrs.has('srcset')) {
      for (const candidate of attrs.get('srcset').split(',')) {
        const value = candidate.trim().split(/\s+/)[0];
        if (value) references.push({ file, value, kind: 'srcset' });
      }
    }
    for (const key of ['aria-labelledby', 'aria-describedby', 'for']) {
      if (!attrs.has(key)) continue;
      for (const id of attrs.get(key).trim().split(/\s+/)) {
        if (id) references.push({ file, value: `#${id}`, kind: key });
      }
    }
    for (const value of attrs.values()) cssReferences(value, file);
    if (!match[0].endsWith('/>') && (xml || !voidTags.has(name))) stack.push(name);
  }
  for (const name of stack.reverse()) fail(file, `unclosed <${name}>`);
  if (xml) {
    if (tags[0]?.name !== 'svg' || tags[0].attrs.get('xmlns') !== 'http://www.w3.org/2000/svg') {
      fail(file, 'SVG needs an <svg> root with the SVG namespace');
    }
  } else {
    if (!/^\s*<!doctype html>/i.test(source)) fail(file, 'missing HTML5 doctype');
    if (!tags.find(tag => tag.name === 'html')?.attrs.get('lang')) fail(file, 'missing document language');
    if (tags.filter(tag => tag.name === 'main').length !== 1) fail(file, 'expected one main element');
    for (const image of tags.filter(tag => tag.name === 'img')) {
      if (!image.attrs.has('alt')) fail(file, `image ${image.attrs.get('src') || '(no source)'} needs an alt attribute`);
    }
  }
  const document = { source, ids, tags };
  documents.set(file, document);
  return document;
}

async function checkReference(reference, origin) {
  const { file, value, kind } = reference;
  if (!value.trim() || /^(?:data|mailto|tel):/i.test(value)) return;
  let url;
  try {
    const source = label(file).split('/').map(encodeURIComponent).join('/');
    url = new URL(value, `${origin}/${source}`);
  } catch {
    fail(file, `invalid ${kind} URL ${JSON.stringify(value)}`);
    return;
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    fail(file, `unsupported ${kind} URL scheme in ${JSON.stringify(value)}`);
    return;
  }
  if (url.origin !== origin) return; // Never fetch outside resources during a static check.
  let decodedPath;
  let fragment;
  try {
    decodedPath = decodeURIComponent(url.pathname);
    fragment = decodeURIComponent(url.hash.slice(1));
  } catch {
    fail(file, `invalid URL encoding in ${JSON.stringify(value)}`);
    return;
  }
  let target = path.resolve(root, `.${decodedPath}`);
  if (path.relative(root, target).startsWith('..') || path.isAbsolute(path.relative(root, target))) {
    fail(file, `reference leaves the published directory: ${JSON.stringify(value)}`);
    return;
  }
  try {
    if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
    if (!(await stat(target)).isFile()) throw new Error('not a file');
  } catch {
    fail(file, `missing ${kind} target ${JSON.stringify(value)}`);
    return;
  }
  if (fragment && /\.(?:html|svg)$/i.test(target)) {
    const document = documents.get(target);
    if (!document?.ids.has(fragment)) fail(file, `missing fragment #${fragment} in ${label(target)}`);
  }
}

const files = await walk(root);
const html = files.filter(file => file.endsWith('.html'));
const css = files.filter(file => file.endsWith('.css'));
const svg = files.filter(file => file.endsWith('.svg'));
for (const file of [...html, ...svg]) parseMarkup(await readFile(file, 'utf8'), file, file.endsWith('.svg'));
for (const file of css) cssReferences(await readFile(file, 'utf8'), file);

const cnameFile = path.join(root, 'CNAME');
const domain = (await readFile(cnameFile, 'utf8')).trim();
if (!/^[a-z\d](?:[a-z\d.-]*[a-z\d])?\.[a-z]{2,}$/i.test(domain)) fail(cnameFile, 'invalid custom domain');
const origin = `https://${domain}`;
for (const reference of references) await checkReference(reference, origin);

const indexFile = path.join(root, 'index.html');
const index = documents.get(indexFile);
if (!index) fail(indexFile, 'missing site entry point');
else {
  const meta = new Map(index.tags.filter(tag => tag.name === 'meta').map(tag => [tag.attrs.get('property') || tag.attrs.get('name'), tag.attrs.get('content')]));
  const canonical = index.tags.find(tag => tag.name === 'link' && tag.attrs.get('rel') === 'canonical')?.attrs.get('href');
  if (canonical !== `${origin}/`) fail(indexFile, 'canonical URL does not match CNAME');
  if (meta.get('og:url') !== canonical) fail(indexFile, 'og:url differs from the canonical URL');
  const title = decode(index.source.match(/<title>([^]*?)<\/title>/i)?.[1] || '').trim();
  if (!title || meta.get('og:title') !== title) fail(indexFile, 'document title and og:title must agree');
  for (const name of ['description', 'og:description', 'og:image', 'og:image:alt']) {
    if (!meta.get(name)?.trim()) fail(indexFile, `missing ${name} metadata`);
  }
  const stylesheet = await readFile(path.join(root, 'styles.css'), 'utf8');
  const background = stylesheet.match(/--bg\s*:\s*(#[\da-f]{6})/i)?.[1]?.toLowerCase();
  for (const file of html) {
    const theme = documents.get(file).tags.find(tag => tag.name === 'meta' && tag.attrs.get('name') === 'theme-color')?.attrs.get('content')?.toLowerCase();
    if (!background || theme !== background) fail(file, 'theme-color differs from the CSS background');
  }
  if (meta.get('og:image')) {
    const image = new URL(meta.get('og:image'), `${origin}/`);
    if (image.origin !== origin) fail(indexFile, 'social preview should use this site’s published asset');
    else {
      await checkReference({ file: indexFile, value: image.href, kind: 'og:image' }, origin);
      if (image.pathname.endsWith('.png')) {
        try {
          const bytes = await readFile(path.join(root, decodeURIComponent(image.pathname)));
          if (bytes.length < 24 || !bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw new Error('invalid PNG header');
          if (Number(meta.get('og:image:width')) !== bytes.readUInt32BE(16) || Number(meta.get('og:image:height')) !== bytes.readUInt32BE(20)) {
            fail(indexFile, 'social preview dimensions differ from the PNG');
          }
        } catch (error) { fail(indexFile, `cannot inspect social preview: ${error.message}`); }
      }
    }
  }
}

for (const file of [...html, ...css, path.join(root, 'main.js')]) {
  const source = await readFile(file, 'utf8');
  if (/type-sequence|glyph-motion|type-control/.test(source)) fail(file, 'contains discarded split-letter opening code');
}
for (const name of ['after-class.html', 'studio.css', 'studio.js', 'DIRECTION.md']) {
  if (files.includes(path.join(root, name))) fail(path.join(root, name), 'discarded draft should be removed from the published site');
}
const licenses = ['geist-LICENSE.txt', 'geist-mono-LICENSE.txt', 'instrument-serif-LICENSE.txt'];
for (const name of licenses) {
  const file = path.join(root, 'assets', name);
  try {
    const license = await readFile(file, 'utf8');
    if (!/Copyright/i.test(license) || !/SIL OPEN FONT LICENSE Version 1\.1/i.test(license) || !/PERMISSION & CONDITIONS/.test(license)) {
      fail(file, 'font copyright and complete OFL notice must be preserved');
    }
  } catch { fail(file, 'missing font license'); }
}

if (errors.length) {
  console.error(`Static validation failed (${errors.length}):\n${errors.map(error => `  - ${error}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Static validation passed: ${html.length} HTML, ${css.length} CSS, ${svg.length} SVG, ${references.length} references, ${licenses.length} font licenses.`);
  console.log('Run node --check main.js separately. Visual, motion and interaction checks require a browser.');
}
