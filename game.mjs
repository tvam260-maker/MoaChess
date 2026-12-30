import {Chess, DEFAULT_POSITION} from './vendor/chess.mjs';
export {Chess, DEFAULT_POSITION};
export const LEVELS=[{skill:0,ms:120},{skill:4,ms:220},{skill:9,ms:400},{skill:15,ms:750},{skill:20,ms:1300}];
export function atPly(game,ply) {
  const history=game.history({verbose:true});
  const copy=new Chess(history[0]?.before??game.fen());
  for(const move of history.slice(0,ply)) copy.move({from:move.from,to:move.to,promotion:move.promotion});
  return copy;
}
export function positionCommand(game){
  const h=game.history({verbose:true}),initial=h[0]?.before??game.fen();
  return 'position '+(initial===DEFAULT_POSITION?'startpos':'fen '+initial)+(h.length?' moves '+h.map(m=>m.from+m.to+(m.promotion??'')).join(' '):'');
}
export function outcome(game){
  if(game.isCheckmate())return {text:(game.turn()==='w'?'흑':'백')+' 승리 · 체크메이트',result:game.turn()==='w'?'0-1':'1-0'};
  if(game.isStalemate())return {text:'무승부 · 스테일메이트',result:'1/2-1/2'};
  if(game.isInsufficientMaterial())return {text:'무승부 · 기물 부족',result:'1/2-1/2'};
  if(game.isThreefoldRepetition())return {text:'무승부 · 3회 동형 반복',result:'1/2-1/2'};
  if(game.isDrawByFiftyMoves())return {text:'무승부 · 50수 규칙',result:'1/2-1/2'};
  const recorded=game.getHeaders().Result;
  if(['1-0','0-1','1/2-1/2'].includes(recorded))return {text:'기보 종료 · '+(recorded==='1-0'?'백 승리':recorded==='0-1'?'흑 승리':'무승부'),result:recorded};
  return null;
}
export function serialize(game){game.setHeader('Result',outcome(game)?.result??'*');return game.pgn({maxWidth:80,newline:'\n'});}
export function parsePgn(pgn){if(typeof pgn!=='string'||!pgn.trim()) throw Error('빈 기보');const game=new Chess();game.loadPgn(pgn);return game;}
export function uciMove(uci){return /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)?{from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]}:null;}
