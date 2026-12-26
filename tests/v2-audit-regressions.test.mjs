import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageTree} from '../scripts/page-tree.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../src/pages/'+name+'.json',import.meta.url),'utf8'));
const walk=nodes=>nodes.flatMap(n=>typeof n==='string'?[]:[n,...walk(n.children)]);
test('MIRROR iframe contains no raw fallback markup that could break hydration',async()=>{
 const nodes=walk(pageTree((await read('mirror-2024')).contentHtml));
 const player=nodes.find(n=>n.tag==='iframe');
 assert.ok(player);assert.equal(player.props.src,'https://suno.com/embed/55b274cd-1824-49e4-9b86-5e061c73e2ee');
 assert.equal(player.children.length,0);
 assert.ok(nodes.some(n=>n.tag==='a'&&n.props.href==='https://suno.com/song/55b274cd-1824-49e4-9b86-5e061c73e2ee'));
});
test('SOMETIME release metadata and track list have a real responsive single-column rule',async()=>{
 const page=await read('sometime');
 assert.match(page.headHtml,/@media\(max-width:700px\)\{\.stm-release-grid\{grid-template-columns:minmax\(0,1fr\)/);
 assert.match(page.headHtml,/\.stm-tracklist li\{grid-template-columns:32px minmax\(0,1fr\) auto/);
 assert.equal((page.contentHtml.match(/class="stm-tracklist"/g)||[]).length,1);
 assert.ok(page.contentHtml.includes('YOU AND I (VOCAL UNIT)'));
});
