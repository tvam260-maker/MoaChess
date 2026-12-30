import {LEVELS,positionCommand,uciMove} from './game.mjs';
const ENGINE='./engine/stockfish-17.1-lite-single-03e3232.js';
export class Engine{
  constructor(){this.worker=null;this.job=null;this.ready=false;}
  stop(reason='중단'){const job=this.job;this.job=null;this.ready=false;if(this.worker)this.worker.terminate();this.worker=null;if(job){clearTimeout(job.timer);job.reject(new Error(reason));}}
  search(game,{level=2,analysis=false}={}){
    if(this.job)this.stop();
    return new Promise((resolve,reject)=>{
      const setting=analysis?{skill:20,ms:1400}:LEVELS[level]??LEVELS[2];
      const job={resolve,reject,phase:'uci',last:null,position:positionCommand(game),setting};
      this.job=job;
      job.timer=setTimeout(()=>this.stop('엔진 응답 시간 초과'),25000);
      const send=s=>this.worker.postMessage(s);
      const start=()=>{job.phase='search';send(job.position);send('go movetime '+setting.ms);};
      const configure=()=>{job.phase='ready';send('setoption name Hash value 16');send('setoption name Skill Level value '+setting.skill);send('isready');};
      try{
        if(!this.worker){this.worker=new Worker(ENGINE);this.ready=false;}
        this.worker.onerror=()=>this.stop('엔진을 시작할 수 없습니다.');
        this.worker.onmessage=e=>{
          if(this.job!==job)return;
          for(const line of String(e.data).split(/\r?\n/)){
            if(line==='uciok'&&job.phase==='uci'){this.ready=true;configure();}
            else if(line==='readyok'&&job.phase==='ready')start();
            else if(line.startsWith('info ')&&line.includes(' pv ')){
              const score=line.match(/\bscore (cp|mate) (-?\d+)/),depth=line.match(/\bdepth (\d+)/),pv=line.match(/\bpv (.+)$/);
              if(score&&pv)job.last={type:score[1],score:Number(score[2]),depth:Number(depth?.[1]??0),pv:pv[1].split(' ')};
            }else if(line.startsWith('bestmove ')&&job.phase==='search'){
              const uci=line.split(' ')[1];clearTimeout(job.timer);this.job=null;resolve({move:uciMove(uci),uci,info:job.last});
            }
          }
        };
        if(this.ready)configure();else send('uci');
      }catch(err){this.stop(String(err.message??err));}
    });
  }
}
