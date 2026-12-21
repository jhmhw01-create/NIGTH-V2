import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {parseFragment} from 'parse5';
import {pageTree} from '../scripts/page-tree.mjs';
import {routeData,serializeRouteData} from '../scripts/route-data.mjs';

const page=JSON.parse(await readFile(new URL('../src/pages/listen.json',import.meta.url),'utf8'));
const walk=nodes=>nodes.flatMap(node=>typeof node==='string'?[]:[node,...walk(node.children)]);
const render=node=>typeof node==='string'?node:createElement(node.tag,node.props,...node.children.map(render));
const data=routeData('listen.html',{trees:{'listen.html':pageTree(page.contentHtml)},navigation:{}});
const clientData=JSON.parse(serializeRouteData(data));

test('LISTEN preserves native players through route serialization and React SSR',()=>{
  assert.deepEqual(clientData,data);
  const nodes=walk(clientData.nodes);
  assert.equal(nodes.some(node=>node.tag==='iframe'||node.props.className==='listen-suno-player'),false);
  const audio=nodes.filter(node=>node.tag==='audio');
  assert.equal(audio.length,19);
  for(const player of audio){
    const dom=parseFragment(renderToString(render(player))).childNodes[0];
    assert.equal(dom.tagName,'audio');
    const sources=dom.childNodes.filter(node=>node.tagName==='source');
    assert.equal(sources.length,1);
    assert.equal(sources[0].attrs.find(attr=>attr.name==='src').value,player.children.find(node=>node.tag==='source').props.src);
    assert.equal(dom.attrs.find(attr=>attr.name==='aria-label').value,player.props['aria-label']);
    assert.deepEqual(dom.childNodes.filter(node=>node.nodeName==='#text').map(node=>node.value),player.children.filter(child=>typeof child==='string'));
  }
});

test('LISTEN keeps controls and accessible labels for every track',()=>{
  const audio=walk(clientData.nodes).filter(node=>node.tag==='audio');
  for(const {props,children} of audio){
    assert.equal(props.controls,true);
    assert.equal(props.controlsList,'nodownload');
    assert.equal(props.preload,'metadata');
    assert.ok(props['aria-label']);
    assert.equal(children.find(node=>node.tag==='source').props.type,'audio/mpeg');
  }
});
