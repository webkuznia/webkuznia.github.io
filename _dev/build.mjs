// Local preview without Ruby: renders the Jekyll site with liquidjs into _dev/_site.
// GitHub Pages builds the real site with Jekyll; this is only for checking pages locally.
//   cd _dev && npm install && npm run preview   ->  http://localhost:4000
import { Liquid } from 'liquidjs';
import yaml from 'js-yaml';
import matter from 'gray-matter';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_dev', '_site');
const site = yaml.load(fs.readFileSync(path.join(root, '_config.yml'), 'utf8'));
site.baseurl = process.env.BASEURL ?? site.baseurl ?? '';
site.time = new Date();
site.data = {};
for (const f of fs.readdirSync(path.join(root, '_data'))) {
  if (/\.ya?ml$/.test(f)) site.data[f.replace(/\.ya?ml$/, '')] = yaml.load(fs.readFileSync(path.join(root, '_data', f), 'utf8'));
}

const engine = new Liquid({ root: [path.join(root, '_includes')], extname: '', jekyllInclude: true, strictFilters: true });
engine.registerFilter('relative_url', (u) => site.baseurl + (String(u).startsWith('/') ? u : '/' + u));
engine.registerFilter('jsonify', (v) => JSON.stringify(v));
engine.registerFilter('absolute_url', (u) => site.url + site.baseurl + (String(u).startsWith('/') ? u : '/' + u));

const skip = new Set(['_dev', '_data', '_includes', '_layouts', 'assets', 'node_modules', '.git', '_site']);
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|xml|txt)$/.test(e.name)) pages.push(p);
  }
})(root);

fs.mkdirSync(out, { recursive: true });
for (const e of fs.readdirSync(out)) fs.rmSync(path.join(out, e), { recursive: true, force: true });
for (const file of pages) {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const page = { ...data, url: data.permalink };
  const body = await engine.parseAndRender(content, { site, page });
  const html = data.layout === null ? body.trimStart()
    : await engine.parseAndRender(fs.readFileSync(path.join(root, '_layouts', (data.layout || 'default') + '.html'), 'utf8'), { site, page, content: body });
  const dest = path.join(out, page.url.endsWith('/') ? page.url + 'index.html' : page.url);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
console.log(`Built ${pages.length} pages into _dev/_site`);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };
  const port = Number(process.env.PORT || 4000);
  http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (site.baseurl && p.startsWith(site.baseurl)) p = p.slice(site.baseurl.length) || '/';
    let f = path.join(out, p);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404, { 'content-type': types['.html'] }); return res.end(fs.readFileSync(path.join(out, '404.html'))); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(port, () => console.log(`Preview: http://localhost:${port}${site.baseurl}/`));
}
