import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess,atPly,outcome,serialize,parsePgn,positionCommand,uciMove} from '../game.mjs';
test('초기 합법수 20개, 불법수 거부',()=>{const g=new Chess();assert.equal(g.moves().length,20);assert.throws(()=>g.move('e5'));});
test('캐슬링',()=>{const g=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');g.move('O-O');assert.equal(g.get('f1').type,'r');assert.equal(g.get('g1').type,'k');});
test('앙파상',()=>{const g=new Chess();['e4','a6','e5','d5','exd6'].forEach(m=>g.move(m));assert.equal(g.get('d5'),undefined);assert.equal(g.get('d6').type,'p');});
test('승격 선택',()=>{const g=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');g.move({from:'a7',to:'a8',promotion:'n'});assert.equal(g.get('a8').type,'n');});
test('체크메이트',()=>{const g=new Chess();['f3','e5','g4','Qh4#'].forEach(m=>g.move(m));assert.equal(outcome(g).result,'0-1');});
test('스테일메이트',()=>assert.match(outcome(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).text,/스테일/));
test('기물 부족',()=>assert.match(outcome(new Chess('7k/8/8/8/8/8/8/K7 w - - 0 1')).text,/기물 부족/));
test('3회 반복 및 PGN 재복원',()=>{const g=new Chess();for(let i=0;i<2;i++)['Nf3','Nf6','Ng1','Ng8'].forEach(m=>g.move(m));assert.match(outcome(g).text,/3회/);assert.equal(outcome(parsePgn(serialize(g))).result,'1/2-1/2');});
test('50수 규칙',()=>assert.match(outcome(new Chess('7k/8/8/8/8/8/8/KR6 w - - 100 51')).text,/50수/));
test('복기와 원본 분리',()=>{const g=new Chess();['e4','e5','Nf3'].forEach(m=>g.move(m));const tmp=atPly(g,1);tmp.move('c5');assert.deepEqual(g.history(),['e4','e5','Nf3']);assert.deepEqual(tmp.history(),['e4','c5']);});
test('엔진에 전체 착수 전달',()=>{const g=new Chess();g.move('e4');g.move('c5');assert.equal(positionCommand(g),'position startpos moves e2e4 c7c5');assert.equal(uciMove('e7e8q').promotion,'q');assert.equal(uciMove('(none)'),null);});
test('사용자 국면 PGN 재현',()=>{const g=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');g.move('a8=Q+');const p=parsePgn(serialize(g));assert.equal(p.fen(),g.fen());assert.equal(atPly(g,0).get('a7').type,'p');});
test('PGN 기보 결과 보존',()=>{const g=parsePgn('[Result "1-0"]\n\n1. e4 e5 1-0');assert.equal(outcome(g).result,'1-0');assert.match(serialize(g),/1-0/);});

import {makeAiQuestion} from '../ai-question.mjs';
test('AI 질문은 현재 국면과 일치하는 분석만 포함',()=>{
  const g=new Chess();const old={fen:g.fen(),text:'추천: e4'};
  assert.match(makeAiQuestion(g,{analysis:old}),/추천: e4/);
  g.move('d4');assert.doesNotMatch(makeAiQuestion(g,{analysis:old}),/추천: e4/);
  assert.match(makeAiQuestion(g,{analysis:old}),/엔진 분석 없음/);
  assert.match(makeAiQuestion(g,{question:'왜 d4인가요?'}),/왜 d4인가요/);
});
test('AI 질문은 복기와 가상 수를 구별하고 실제 기보를 수정하지 않음',()=>{
  const game=new Chess();['e4','e5','Nf3'].forEach(m=>game.move(m));
  const review=atPly(game,1);const prompt=makeAiQuestion(review,{mode:'복기'});
  assert.match(prompt,/복기/);assert.doesNotMatch(prompt,/Nf3/);
  review.move('c5');assert.match(makeAiQuestion(review,{mode:'가상 수읽기'}),/c5/);
  assert.deepEqual(game.history(),['e4','e5','Nf3']);
});
