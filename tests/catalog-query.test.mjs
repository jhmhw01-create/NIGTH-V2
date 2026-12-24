import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogQuery} from '../src/react/catalogQuery.mjs';

test('collection titles and descriptions match across spaces, case and punctuation',()=>{
  const card='CODE : NIGHT 비하인드';
  for(const query of ['','code night','codenight','비하인드 CODE','Code-Night'])assert.ok(catalogQuery(query)(card));
  assert.ok(!catalogQuery('code 월하야')(card));
  assert.ok(catalogQuery('월하야 화보')('한복 화보집 · 월 하 야'));
});
