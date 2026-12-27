import {createHash} from 'node:crypto';
import {readFile, writeFile, mkdir, readdir, cp, stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join, basename} from 'node:path';
import {PageLayout} from '../src/components/layout.mjs';
import {renderCollections} from '../src/components/collections.mjs';
import {buildReactPages} from './build-react.mjs';
import {auditSite} from './audit-site.mjs';
import {auditLegacyAssets} from './audit-legacy-assets.mjs';
import {normalizeSeasonGreetingsPage} from './season-greetings-normalization.mjs';
import {syncHubPage} from './hub-sync.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const siteBase = 'https://jhmhw01-create.github.io/NIGHT-V3/';
const output = join(root, 'dist');
await mkdir(output, {recursive:true});
const pagesDir = join(root, 'src/pages');
const pages = await readdir(pagesDir);
const routes = new Set();
const collections = {};
for (const name of ['albums','notices','memberships','galleryCards','contentsEntries']) {
  collections[name] = JSON.parse(await readFile(join(root,'src/data',name+'.json'),'utf8'));
}
for (const file of pages.filter(file => file.endsWith('.json')).sort()) {
  let page = JSON.parse(await readFile(join(pagesDir,file),'utf8'));
  page = normalizeSeasonGreetingsPage(page);
  page = syncHubPage(page);
  page.contentHtml = renderCollections(page.contentHtml,collections);
  if (!/^[a-z0-9-]+\.html$/.test(page.route) || basename(page.route) !== page.route) throw Error('Invalid route: ' + page.route);
  if (routes.has(page.route)) throw Error('Duplicate route: ' + page.route);
  routes.add(page.route);
  await writeFile(join(output,page.route),PageLayout(page),'utf8');
}
const legacyMemberRedirects = {'member-taehun.html':'member-taehoon.html'};
for (const [legacyRoute, canonicalRoute] of Object.entries(legacyMemberRedirects)) {
  if (routes.has(legacyRoute)) throw Error('Legacy redirect conflicts with route: ' + legacyRoute);
  await writeFile(join(output, legacyRoute),`<!doctype html><html lang="ko"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>TAEHOON — NIGHT</title><link rel="canonical" href="${siteBase}${canonicalRoute}"/><meta http-equiv="refresh" content="0; url=${canonicalRoute}"/></head><body><p><a href="${canonicalRoute}">TAEHOON profile</a></p></body></html>`,'utf8');
}
await cp(join(root,'public'),output,{recursive:true});
// Store the movie in transfer-sized parts, but serve one seekable fast-start MP4.
const movieParts = join(root,'media','bad-manners');
const movieDir = join(output,'assets','video');
await mkdir(movieDir,{recursive:true});
const movie = join(movieDir,'bad-manners-1080p.mp4');
const movieHash = createHash('sha256');
for (let i=0; i<31; i++) {
  const chunk = await readFile(join(movieParts,String(i).padStart(2,'0')+'.part'));
  movieHash.update(chunk);
  await writeFile(movie,chunk,{flag:i===0?'w':'a'});
}
if (movieHash.digest('hex') !== 'd55b63b0fcfe4d8967eb435f5340577628f9a99419a7f6e4db7b85beadee89ce') {
  throw new Error('Bad Manners MP4 integrity check failed');
}

await cp(join(root,'media','medley','poster.jpg'),join(movieDir,'medley.jpg'));
const medley = join(movieDir,'medley-1080p.mp4');
const medleyHash = createHash('sha256');
for(let i=0;i<27;i++){
  const chunk=await readFile(join(root,'media','medley',String(i).padStart(2,'0')+'.part'));
  medleyHash.update(chunk);
  await writeFile(medley,chunk,{flag:i===0?'w':'a'});
}
if(medleyHash.digest('hex')!=='383bc91bd5f21071ccbdde51001261fc8eb6c447080700c8efb0436db99d3f55'){
  throw new Error('Medley MP4 integrity check failed');
}
const sitemapUrls = [...routes].sort().map(route => route === 'index.html' ? siteBase : siteBase + route);
await writeFile(join(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,'utf8');
await writeFile(join(output,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${siteBase}sitemap.xml\n`,'utf8');
await buildReactPages();
let hasOriginalAssets = false;
try { hasOriginalAssets = (await stat(join(output,'assets/css/style.css'))).isFile(); } catch {}
console.log('Built ' + routes.size + ' routes with shared Header/Footer.');
if (!hasOriginalAssets) console.log('Asset overlay build: retain original assets directory, or copy it into public/assets before building a standalone site.');
if (hasOriginalAssets) {
  const audit=await auditSite(output);
  console.log(`Site audit passed: ${audit.pages} pages, ${audit.links} local references, ${audit.files} unique targets.`);
  const legacy=await auditLegacyAssets(output,{write:process.env.UPDATE_LEGACY_ASSET_AUDIT==='1'});
  console.log(`Legacy asset audit passed: ${legacy.assets} public CSS/JS (${legacy.runtime} runtime, ${legacy.buildInput} build-input, ${legacy.unresolved} unresolved).`);
}

let publishedBytes=0;
for(const entry of await readdir(output,{recursive:true,withFileTypes:true})){
  if(entry.isFile()) publishedBytes+=(await stat(join(entry.parentPath,entry.name))).size;
}
console.log('Published bytes',publishedBytes);
if(publishedBytes>=1_000_000_000) throw new Error('Pages size limit exceeded');
