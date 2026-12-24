import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const css=await readFile(new URL('../public/assets/css/home-fashion.css',import.meta.url),'utf8');
test('fashion theme is strictly scoped to home, with no unscoped root or information override',()=>{
 const clean=css.replace(/\/\*[\s\S]*?\*\//g,'');
 for(const rule of clean.matchAll(/([^{}]+)\{[^{}]*\}/g))for(const selector of rule[1].split(','))assert(selector.trim().startsWith('body[data-night-surface="home"]'));
 assert(!css.includes('data-night-surface="information"'));assert(!css.includes(':root'));
 assert.match(css,/opacity:1;filter:none/);assert.match(css,/\.hero::after\{display:none\}/);
 assert.match(css,/\.member-info\{position:static/);assert.match(css,/\.home-archive-card:hover\{transform:none;background:none/);
 assert.match(css,/max-height:calc\(100dvh - 76px\)/);assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/aspect-ratio:3\/4;object-fit:contain/);
});
test('current home photographs and functional destinations remain present',async()=>{
 const home=await readFile(new URL('../src/react/HomePage.jsx',import.meta.url),'utf8');
 for(const image of ['home-hero-night.webp','home-about-night.webp','home-profile-doha.webp','home-profile-ihwan.webp','home-profile-jiwoo.webp','home-profile-taehoon.webp','home-profile-woohyun.webp','night-lightstick-v2-07-design-evolution.webp'])assert(home.includes(image));
 for(const href of ['discography.html','gallery.html','contents.html','archive.html','notice.html','fanclub.html','five-voices.html','#members','listen.html'])assert(home.includes(href));
 assert(home.includes('function Hero()'));
 assert(home.includes('function About()'));
 assert(home.includes('function Members()'));
 assert.match(home,/action="archive.html" role="search"/);assert.match(home,/name="q"/);assert.match(home,/2022\.11\.15/);
 assert(!home.includes('assets/images/2029/rest/next-time.webp'));
 assert(!home.includes('listen.html#next-time'));
 assert(!home.includes('discography.html#rest'));
 assert(!home.includes('function LatestMusic()'));
 assert(!home.includes('NEXT TIME · 2029.11.02'));
 assert(!home.includes('function Anniversary()'));
 assert(!home.includes('FIVE YEARS. ONE NIGHT.'));
 assert(home.includes('데뷔 초반 섹시 콘셉트와 강렬한 무대 장악력을 앞세워'));
 assert(home.includes('Billboard Global Excl. U.S.에 처음 진입하며 빠르게 주목받았다.'));
 assert(!home.includes('데뷔 초반 다크 섹시를 기반으로 한 음악과 키 비주얼'));
});

test('home leads with search and keeps both books and behind galleries together',async()=>{
 const home=await readFile(new URL('../src/react/HomePage.jsx',import.meta.url),'utf8');
 assert.ok(home.includes('<Hero/><HomeGuide updates={updates}/><PhotoBooks/>'));
 assert.ok(home.includes('href="#photobooks"')&&home.includes('id="photobooks"'));
 const books=home.split('function PhotoBooks()')[1].split('function EditorialFeature')[0];
 for(const slug of ['code-night','wolhaya']){
   assert.ok(books.includes('href="'+slug+'.html"'));
   assert.ok(books.includes('href="'+slug+'-behind.html"'));
 }
});
