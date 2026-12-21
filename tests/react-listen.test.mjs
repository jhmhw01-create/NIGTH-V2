import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageTree} from '../scripts/page-tree.mjs';
const walk=nodes=>nodes.flatMap(n=>typeof n==='string'?[]:[n,...walk(n.children)]);
test('Listen offers all nineteen tracks as local MP3s in release order',async()=>{
  const page=JSON.parse(await readFile(new URL('../src/pages/listen.json',import.meta.url),'utf8'));
  const nodes=walk(pageTree(page.contentHtml));
  const players=nodes.filter(n=>n.tag==='audio');
  assert.equal(players.length,19);
  assert(players.every(n=>n.props.controls===true && n.props.preload==='metadata' && !n.props.autoPlay));
  const paths=nodes.filter(n=>n.tag==='source').map(n=>n.props.src);
  assert.equal(new Set(paths).size,19);
  assert(paths.includes('assets/audio/take-it-back.mp3'));
  assert(paths.includes('assets/audio/after-midnight.mp3'));
  assert.equal(nodes.some(n=>n.tag==='iframe'),false);
  assert.deepEqual(paths,[
    "assets/audio/listen/bad-manners.mp3",
    "assets/audio/listen/5mm.mp3",
    "assets/audio/listen/cinematic.mp3",
    "assets/audio/listen/next-time.mp3",
    "assets/audio/listen/paradise.mp3",
    "assets/audio/listen/black-night.mp3",
    "assets/audio/take-it-back.mp3",
    "assets/audio/between.mp3",
    "assets/audio/beom.mp3",
    "assets/audio/restart.mp3",
    "assets/audio/not-finish.mp3",
    "assets/audio/no-sunrise.mp3",
    "assets/audio/illusion.mp3",
    "assets/audio/dreamwalker.mp3",
    "assets/audio/reborn.mp3",
    "assets/audio/no-signal.mp3",
    "assets/audio/shadow-play.mp3",
    "assets/audio/obsession.mp3",
    "assets/audio/after-midnight.mp3"
]);
  assert.deepEqual(players.slice(0,6).map(n=>n.props['aria-label']),["BAD MANNERS 재생","5MM 재생","CINEMATIC 재생","NEXT TIME 재생","PARADISE 재생","BLACK NIGHT 재생"]);
  assert(!page.contentHtml.includes('이 곡은 공식 사이트 내 스트리밍을 지원하지 않습니다.'));
});
