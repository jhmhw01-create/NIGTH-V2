import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {codeNightPages as pages,codeNightBehind as behind} from '../src/data/codeNight.mjs';
import {codeNightChapters} from '../src/react/codeNightChapters.mjs';
import {reactRoutes} from '../src/react/routes.mjs';
import {buildSearchCatalog} from '../scripts/search-catalog.mjs';
import {searchRecords} from '../src/react/search.mjs';
import {readImageDimensions} from '../scripts/image-dimensions.mjs';

const json=async name=>JSON.parse(await readFile(new URL('../src/'+name+'.json',import.meta.url),'utf8'));
const folder='assets/images/code-night/';

test('CODE : NIGHT preserves the covers, four chapters and corresponding behind pairs',async()=>{
  assert.equal(pages.length,34);
  assert.equal(behind.length,8);
  assert.equal(pages[0].src,folder+'cover-front.webp');
  assert.equal(pages.at(-1).src,folder+'cover-back.webp');
  assert.deepEqual(codeNightChapters.map(c=>c.page),[2,10,18,26]);
  assert.deepEqual(codeNightChapters.map(c=>c.title),['HONOR','OPERATION','OFF DUTY','VICTORY']);
  for(const [i,{title,page,rows}] of codeNightChapters.entries()){
    for(let j=0;j<8;j++){
      const frame=pages[page-1+j];
      assert.equal(frame.title,title);
      assert.equal(frame.src,folder+'ch0'+(i+1)+'-0'+(j+1)+'.webp');
    }
    assert.deepEqual(rows.flat(),[2*i,2*i+1]);
    for(const n of rows.flat())assert.equal(behind[n].src,folder+'behind-0'+(n+1)+'.webp');
  }
  const sizes=await readImageDimensions(fileURLToPath(new URL('../public/'+folder,import.meta.url)));
  const images=[...pages,...behind];
  assert.equal(Object.keys(sizes).length,42);
  assert.equal(new Set(images.map(p=>p.src)).size,42);
  for(const {src,width,height,alt,members} of images){
    assert.deepEqual(sizes[src.slice(folder.length)],{width,height});
    assert.ok(alt.trim()&&members.trim());
  }
});

test('CODE : NIGHT book and behind appear separately in search, home, contents and gallery',async()=>{
  const routes=['code-night.html','code-night-behind.html'];
  const documents={};
  const home=await readFile(new URL('../src/react/HomePage.jsx',import.meta.url),'utf8');
  for(const route of routes){
    assert.equal(reactRoutes.filter(x=>x===route).length,1);
    const page=await json('pages/'+route.slice(0,-5));
    documents[route]={headHtml:page.headHtml,markup:page.contentHtml};
    assert.ok(home.includes('href="'+route+'"'));
    for(const list of ['galleryCards','contentsEntries']){
      assert.equal((await json('data/'+list)).filter(card=>card.href===route).length,1);
    }
  }
  const catalog=buildSearchCatalog({routes,documents,albums:[]});
  const hits=query=>searchRecords(catalog,{category:'visual',query}).map(r=>r.href);
  assert.deepEqual(hits('코드나이트 비하인드'),[routes[1]]);
  assert.deepEqual(hits('CODE NIGHT 포토북'),[routes[0]]);
  assert.equal(hits('코드 나이트 제복').length,2);
});
