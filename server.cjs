const express=require('express'),http=require('node:http'),{Server}=require('socket.io'),crypto=require('node:crypto'),QR=require('qrcode');
const {zone,begin,reveal,snapshot,questions}=require('./game.cjs');
const app=express(),server=http.createServer(app),io=new Server(server,{maxHttpBufferSize:16384,connectionStateRecovery:{maxDisconnectionDuration:30000,skipMiddlewares:false}});
// Serve only browser assets. Keep server code and answer data private.
for (const file of ['index.html', 'multiplayer.html', 'style.css', 'app.js', 'street-avatar.js', 'avatars.html']) {
  app.get(file === 'index.html' ? ['/', '/index.html'] : '/' + file,
    (_, res) => res.sendFile(__dirname + '/' + file));
}
app.use('/addons', express.static(__dirname + '/node_modules/three/examples/jsm'));
app.use('/vendor', express.static(__dirname + '/node_modules/three/build'));
app.get('/multiplayer-status', (_, res) => res.json({ oxArena: true }));
app.get('/health',(_,res)=>res.json({ok:true}));
app.get('/qr',async(req,res)=>{try{const u=new URL(req.query.url);if(!['http:','https:'].includes(u.protocol)||u.href.length>1000)throw Error();res.type('image/png').send(await QR.toBuffer(u.href,{width:240,margin:2}));}catch{res.status(400).end();}});
const disconnectTimers=new Map();
const rooms=new Map(),duration=Number(process.env.ROUND_MS)||10000,explainMs=Number(process.env.REVEAL_MS)||3000;
function emit(r){io.to(r.code).emit('state',snapshot(r,Date.now()));}
io.on('connection',s=>{
 let room=s.recovered?rooms.get(s.data.code):null, role=room?s.data.role:null;
 if(room){clearTimeout(disconnectTimers.get(s.id));disconnectTimers.delete(s.id);const p=room.players.get(s.id);if(p){p.connected=true;p.input={x:0,z:0};}if(role==='host'&&room.pausedAt){room.deadline+=Date.now()-room.pausedAt;room.pausedAt=null;}emit(room);}

 s.on('create',(data={},ack=()=>{})=>{if(room)return ack({error:'이미 방에 참여 중이에요.'});if(rooms.size>=100)return ack({error:'잠시 후 다시 시도해주세요.'});const code=crypto.randomInt(100000,1000000).toString();const r={code,host:s.id,phase:'lobby',index:-1,deadline:0,questions:questions.slice(data.set===2?12:0,data.set===2?24:12),players:new Map(),touched:Date.now(),solo:!!data.solo};rooms.set(code,r);room=r;role='host';s.data={code,role};s.join(code);if(r.solo)addPlayer(r,s,{name:data.name||'나',color:data.color});ack({code,id:s.id,host:true});emit(r);});
 function addPlayer(r,s,data){const name=String(data.name||'학생').trim().slice(0,12)||'학생';r.players.set(s.id,{id:s.id,connected:true,name,color:Math.max(0,Math.min(5,Number(data.color)||0)),x:0,z:5,y:0,vy:0,score:0,answer:null,correct:null,input:{x:0,z:0},lastInput:Date.now()});}
 s.on('join',(data={},ack=()=>{})=>{if(room)return ack({error:'이미 방에 참여 중이에요.'});const r=rooms.get(String(data.code));if(!r)return ack({error:'방 번호를 확인해주세요.'});if(r.phase!=='lobby')return ack({error:'이미 시작한 퀴즈예요. 다음 게임에 참여해주세요.'});if(r.players.size>=40)return ack({error:'최대 40명까지 참여할 수 있어요.'});room=r;role='player';s.data={code:r.code,role};s.join(r.code);addPlayer(r,s,data);ack({code:r.code,id:s.id,host:false});emit(r);});
 s.on('start',()=>{if(room&&role==='host'&&room.phase==='lobby'&&room.players.size){begin(room,Date.now(),duration);emit(room);}});
 s.on('input',(data={})=>{const p=room?.players.get(s.id);if(!p||!Number.isFinite(data.x)||!Number.isFinite(data.z))return;const len=Math.max(1,Math.hypot(data.x,data.z));p.input={x:data.x/len,z:data.z/len};p.lastInput=Date.now();if(data.jump&&p.y===0&&room.phase!=='reveal')p.vy=6;});
 s.on('disconnect',reason=>{if(!room)return;console.info('disconnect',role,reason);const p=room.players.get(s.id);if(p){p.input={x:0,z:0};p.connected=false;}const cleanup=()=>{disconnectTimers.delete(s.id);if(role==='host'){io.to(room.code).emit('closed','진행자 연결을 복구하지 못했어요. 새 방에 참여해주세요.');io.in(room.code).socketsLeave(room.code);rooms.delete(room.code);}else{room.players.delete(s.id);emit(room);}};if(['transport close','transport error','ping timeout'].includes(reason)){if(role==='host')room.pausedAt=Date.now();disconnectTimers.set(s.id,setTimeout(cleanup,30000));emit(room);}else cleanup();});
});
setInterval(()=>{const now=Date.now();for(const r of rooms.values()){if(r.pausedAt){emit(r);continue;}if(r.phase==='question'&&now>=r.deadline)reveal(r,now,explainMs);else if(r.phase==='reveal'&&now>=r.deadline)begin(r,now,duration);for(const p of r.players.values()){if(['lobby','question'].includes(r.phase)&&now-p.lastInput<300){p.x=Math.max(-13,Math.min(13,p.x+p.input.x*0.3));p.z=Math.max(-8,Math.min(8,p.z+p.input.z*0.3));}if(p.y>0||p.vy>0){p.vy-=0.6;p.y=Math.max(0,p.y+p.vy*.05);if(!p.y)p.vy=0;}}emit(r);}},50);
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('OX Arena ready'));
