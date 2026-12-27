import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const data=JSON.parse(await readFile(new URL('../src/data/member-signatures.json',import.meta.url),'utf8'));
const original={
  "assets/images/signatures/navy/DOHA.png": "6de610a9415469673a7261928120e09e8726a3bd9619fb978d50604040271086",
  "assets/images/signatures/navy/IHWAN.png": "cba085506cab04a2ebcf4485a42f5b22343a26e8d47faf8dac5e16445435738d",
  "assets/images/signatures/navy/JIWOO.png": "d08aaae673f5d2080505afcdf06f48cfd4a3ac148dba2898d03f3d615196f83d",
  "assets/images/signatures/navy/TAEHOON.png": "19f5a7a9aeabd8d5f256b225c90b3339ee5c259f814bc5f7a5d8e3697815d455",
  "assets/images/signatures/navy/WOOHYUN.png": "2e49b3dceb803bd996d9cb7133a480371603bbc4ddbf6b6096fd30d43ac3cab2",
  "assets/images/signatures/white/DOHA.png": "d71d26bd9253912350bcb8a242ed212e12d5e80bdc8057af7da8ef77765b9642",
  "assets/images/signatures/white/IHWAN.png": "afe27347566c0d68fac9f77194fba2856435fbcfdbe9a26191fcf95af0688875",
  "assets/images/signatures/white/JIWOO.png": "b2694ee78e827e6ebfb9311beb0446b9d21ca3b7a6b8177b2d7c1eddf9044440",
  "assets/images/signatures/white/TAEHOON.png": "2ff47392ee2050aa70a1cb08fb22a4354083e19476813c70c83f461bd88f33b9",
  "assets/images/signatures/white/WOOHYUN.png": "869893f8a0baa844c2c9dbf526a005dc54746e44076a45bf053693e7f931e512"
};
test('five member signatures preserve both exact supplied transparent PNG originals',async()=>{
 assert.deepEqual(Object.keys(data),["DOHA","WOOHYUN","JIWOO","IHWAN","TAEHOON"]);
 assert.equal(Object.keys(original).length,10);
 for(const [name,item] of Object.entries(data))for(const variant of ['navy','white']){
  const path=item[variant];assert.equal(path,'assets/images/signatures/'+variant+'/'+name+'.png');
  const bytes=await readFile(new URL('../public/'+path,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),original[path]);
  assert.equal(bytes.readUInt32BE(16),item.width);assert.equal(bytes.readUInt32BE(20),item.height);assert.ok([4,6].includes(bytes[25])||bytes[25]===3&&bytes.includes(Buffer.from('tRNS')));
 }
});

test('every V2 member profile includes exactly its own white signature after the original quote',async()=>{
 for(const [name,item] of Object.entries(data)){
  const page=JSON.parse(await readFile(new URL('../src/pages/member-'+name.toLowerCase()+'.json',import.meta.url),'utf8'));
  const content=page.contentHtml;assert.equal((content.match(/class="member-signature"/g)||[]).length,1);
  assert.ok(content.includes('src="'+item.white+'"'));assert.ok(content.indexOf('class="member-signature"')>content.indexOf('class="quote"'));
  assert.ok(!content.includes(item.navy));
 }
});
