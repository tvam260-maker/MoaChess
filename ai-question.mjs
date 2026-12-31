import {outcome} from './game.mjs';

export function makeAiQuestion(game,{analysis=null,mode='대국',question=''}={}){
  const history=game.history({verbose:true});
  const fen=game.fen();
  const initial=history[0]?.before??fen;
  const notation=history.map((move,i)=>{
    const n=move.before.split(' ').at(-1);
    return (move.color==='w'?n+'. ':i===0?n+'... ':'')+move.san;
  }).join(' ');
  const valid=analysis?.fen===fen;
  return [
    '당신은 친절하고 정확한 체스 교사입니다. 다음은 모아체스에서 현재 보고 있는 국면입니다. 한국어로 설명해 주세요.',
    '보기 상태: '+mode,
    '현재 FEN: '+fen,
    '시작 FEN: '+initial,
    '현재 국면까지의 착수(SAN): '+(notation||'없음'),
    '차례: '+(game.turn()==='w'?'백':'흑'),
    ...(outcome(game)?['결과: '+outcome(game).text]:[]),
    'Stockfish 분석: '+(valid?analysis.text:'현재 국면의 엔진 분석 없음'),
    '질문: '+(question.trim()||'현재 판세와 추천 수의 이유, 가능한 대응, 초보자가 주의할 점을 쉽게 설명해 주세요. 엔진 분석이 없다면 그 사실을 밝히고 독립적인 해설만 해 주세요.'),
    '합법수를 확인하고, 엔진이 제공하지 않은 수치·깊이·수순을 Stockfish 결과처럼 제시하지 마세요. 분석 결과와 일반적인 전략 해설을 구분하세요.'
  ].join('\n');
}
