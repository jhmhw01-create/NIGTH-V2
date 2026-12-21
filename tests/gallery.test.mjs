import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderCollections} from '../src/components/collections.mjs';
test('24 gallery archives render across five categories',async()=>{
  const records=JSON.parse(await readFile(new URL('../src/data/galleryCards.json',import.meta.url),'utf8'));
  const page=JSON.parse(await readFile(new URL('../src/pages/gallery.json',import.meta.url),'utf8'));
  assert.equal(records.length,24);
  assert.equal(new Set(records.map(x=>x.category)).size,5);
  const result=renderCollections(page.contentHtml,{galleryCards:records});
  assert(!result.includes('{{galleryCards:'));
  assert.equal((result.match(/class="gallery-archive-entry"/g)||[]).length,24);
  assert.ok(result.includes('전체 · 24개 아카이브'));
  assert.ok(result.includes('앨범 비주얼 · 9'));
  assert.equal(records.filter(record=>record.category==='music').length,9);
  assert.equal(records.find(record=>record.id==='gallery-fever')?.href,'fever-2031.html');
  for(const record of records)assert(result.includes('href="'+record.href+'"'));
});
