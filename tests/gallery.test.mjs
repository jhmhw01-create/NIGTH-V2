import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {albumRoutes,visualRoutes} from '../src/react/routes.mjs';
import {renderCollections} from '../src/components/collections.mjs';
test('55 gallery archives render across five categories',async()=>{
  const records=JSON.parse(await readFile(new URL('../src/data/galleryCards.json',import.meta.url),'utf8'));
  const page=JSON.parse(await readFile(new URL('../src/pages/gallery.json',import.meta.url),'utf8'));
  assert.equal(records.length,55);
  assert.equal(new Set(records.map(x=>x.category)).size,5);
  const result=renderCollections(page.contentHtml,{galleryCards:records});
  assert(!result.includes('{{galleryCards:'));
  assert.equal((result.match(/class="gallery-archive-entry"/g)||[]).length,55);
  assert.ok(result.includes('전체 · 55개 아카이브'));
  assert.ok(result.includes('앨범 비주얼 · 13'));
  assert.equal(records.filter(record=>record.category==='music').length,13);
  assert.equal(records.find(record=>record.id==='gallery-fever')?.href,'fever-2031.html');
  assert.ok(!result.includes('{{galleryCount:'));
  assert.equal(new Set(records.map(item=>item.href)).size,records.length);
  assert.equal(new Set(records.map(item=>item.id)).size,records.length);
  const music=records.filter(item=>item.category==='music').map(item=>item.href);
  assert.deepEqual(music.sort(),albumRoutes.filter(route=>route!=='era-archive.html').sort());
  for(const route of visualRoutes)assert.ok(records.some(item=>item.category==='visual'&&item.href===route),route);
  for(const group of page.contentHtml.matchAll(/data-collection-group="(\w+)"([\s\S]*?)<\/section>/g)){
    const slots=[...group[2].matchAll(/galleryCards:(\d+)/g)].map(m=>records[Number(m[1])]);
    assert.ok(slots.every(item=>item.category===group[1]));
    const filter=result.split('data-collection-filter="'+group[1]+'"')[1].split('</button>')[0];
    assert.ok(filter.endsWith(' · '+slots.length),filter);
  }
  for(const record of records)assert(result.includes('href="'+record.href+'"'));
});
