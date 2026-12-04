const questions = require('./questions.cjs');
const zone=x=>x < -1.6 ? 'O' : x > 1.6 ? 'X' : null;
function begin(r,now,duration=10000){r.index++;r.phase=r.index>=r.questions.length?'finished':'question';r.deadline=now+duration;for(const p of r.players.values()){p.x=0;p.z=5;p.answer=null;p.correct=null;p.input={x:0,z:0};}}
function reveal(r,now,duration=3000){r.phase='reveal';r.deadline=now+duration;const q=r.questions[r.index];for(const p of r.players.values()){p.answer=zone(p.x);p.correct=p.answer===(q.answer?'O':'X');if(p.correct)p.score+=100;}}
function snapshot(r,now){const q=r.questions[r.index];return {code:r.code,phase:r.phase,index:r.index,total:r.questions.length,paused:!!r.pausedAt,remaining:Math.max(0,r.deadline-(r.pausedAt||now)),question:q?{text:q.text,page:q.page,...(['reveal','finished'].includes(r.phase)?{answer:q.answer,explanation:q.explanation}:{})}:null,players:[...r.players.values()].map(({input,lastInput,token,...p})=>p)};}
module.exports={zone,begin,reveal,snapshot,questions};
