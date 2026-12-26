import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('contents fashion stays scoped, text-only in the index, responsive and keyboard accessible',async()=>{
 const css=await readFile(new URL('../public/assets/css/contents-fashion.css',import.meta.url),'utf8');
 assert.ok(!css.includes('url('));
 // V3 uses original photo thumbnails only in the separate featured-stories hero.
 const imageRules=[...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].filter(match=>/\bimg\b/.test(match[1]));
 assert.ok(imageRules.length>0);
 assert.ok(imageRules.every(match=>match[1].trim().startsWith('body.contents-page .v3-archive-feature-list img')));
 assert.ok(css.includes('.v3-archive-feature-list img{display:block;width:100%;height:116px;aspect-ratio:auto;object-fit:contain'));
 const page=JSON.parse(await readFile(new URL('../src/pages/contents.json',import.meta.url),'utf8'));
 assert.ok(!page.contentHtml.includes('<img'));
 assert.ok(css.includes('body.contents-page .contents-grid.is-filtered .content-card'));
 assert.ok(css.includes('min-height:0'));
 assert.ok(css.includes('grid-template-columns:1fr'));
 assert.ok(css.includes(':focus-visible'));
 const build=await readFile(new URL('../scripts/build-react.mjs',import.meta.url),'utf8');
 assert.ok(build.includes("route==='contents.html'?'<link rel=\"stylesheet\" href=\"assets/css/contents-fashion.css?v='"));
});
