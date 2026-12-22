import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {wolhayaPages,wolhayaBehind} from '../src/data/wolhaya.mjs';
import {reactRoutes} from '../src/react/routes.mjs';
import {buildSearchCatalog} from '../scripts/search-catalog.mjs';
import {searchRecords} from '../src/react/search.mjs';
import {readImageDimensions} from '../scripts/image-dimensions.mjs';

const json=async name=>JSON.parse(await readFile(new URL('../src/'+name+'.json',import.meta.url),'utf8'));

test('WOLHAYA preserves the PDF order, chapter breaks, covers and spread proportions',async()=>{
  const sizes=await readImageDimensions(fileURLToPath(new URL('../public/assets/images/wolhaya/',import.meta.url)));
  assert.equal(wolhayaPages.length,52);
  assert.equal(Object.keys(sizes).length,52);
  for(const [i,page] of wolhayaPages.entries()){
    const name=String(i+1).padStart(2,'0')+'.webp';
    assert.equal(page.src,'assets/images/wolhaya/'+name);
    assert.ok(page.alt.trim());
    assert.equal(sizes[name]?.width,1800);
    assert.equal(sizes[name]?.height,1200);
  }
  for(const [n,title] of [[1,'앞표지'],[2,'목차'],[3,'월광'],[14,'화영'],[25,'풍류'],[37,'야연'],[48,'에필로그'],[52,'뒤표지']]){
    assert.ok(wolhayaPages[n-1].alt.includes(title));
  }
});

test('WOLHAYA is a unique visual search result with links from gallery and contents',async()=>{
  const page=await json('pages/wolhaya');
  const route='wolhaya.html';
  assert.equal(reactRoutes.filter(name=>name===route).length,1);
  const catalog=buildSearchCatalog({routes:[route],documents:{[route]:{headHtml:page.headHtml,markup:page.contentHtml}},albums:[]});
  for(const query of ['월하야','月下夜','WOLHAYA','한복 화보','야연']){
    assert.equal(searchRecords(catalog,{category:'visual',query})[0]?.href,route);
  }
  for(const collection of ['galleryCards','contentsEntries']){
    assert.equal((await json('data/'+collection)).filter(card=>card.href===route).length,1);
  }
});

test('WOLHAYA behind includes the three 05 takes, original proportions and final group shot',async()=>{
  const folder='assets/images/wolhaya-behind/';
  const sizes=await readImageDimensions(fileURLToPath(new URL('../public/'+folder,import.meta.url)));
  const names=Array.from({length:19},(_,i)=>String(i+1).padStart(2,'0')+'.webp');
  names.splice(5,0,'05-1.webp','05-2.webp');
  assert.deepEqual(wolhayaBehind.map(p=>p.src),names.map(n=>folder+n));
  assert.equal(Object.keys(sizes).length,21);
  for(const {src,width,height,alt,members} of wolhayaBehind){
    assert.deepEqual(sizes[src.slice(folder.length)],{width,height});
    assert.ok(alt.trim()&&members.trim());
  }
  assert.equal(wolhayaBehind.filter(p=>p.width<p.height).length,6);
  assert.equal(wolhayaBehind.at(-1).members,'NIGHT');
});

test('WOLHAYA behind is independently searchable and linked from both catalogs',async()=>{
  const page=await json('pages/wolhaya-behind');
  const route=page.route;
  assert.equal(reactRoutes.filter(name=>name===route).length,1);
  const catalog=buildSearchCatalog({routes:[route],documents:{[route]:{headHtml:page.headHtml,markup:page.contentHtml}},albums:[]});
  for(const query of ['월하야비하인드','화보 비하인드','WOLHAYA BEHIND','이환 촬영']){
    assert.equal(searchRecords(catalog,{category:'visual',query})[0]?.href,route);
  }
  for(const collection of ['galleryCards','contentsEntries']){
    assert.equal((await json('data/'+collection)).filter(card=>card.href===route).length,1);
  }
});
