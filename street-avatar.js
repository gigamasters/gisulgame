import * as T from 'three';
import {mergeGeometries} from '/addons/utils/BufferGeometryUtils.js';
export const looks=[
 {name:'CYAN / 윈드브레이커',accent:'#36bad4',hair:'#222537',pants:'#263141',skin:'#edbc9b'},
 {name:'ORANGE / 포니테일',accent:'#f28b42',hair:'#4b2c2b',pants:'#323546',skin:'#eec1a8'},
 {name:'VIOLET / 바시티',accent:'#9075cf',hair:'#272236',pants:'#e0dfda',skin:'#dbab8b'},
 {name:'LIME / 헤드폰',accent:'#a8cc46',hair:'#30262c',pants:'#deded4',skin:'#bf8f72'},
 {name:'BLUE / 비니',accent:'#4976d5',hair:'#342d29',pants:'#262e42',skin:'#e6b696'},
 {name:'PINK / 보브컷',accent:'#dc68a4',hair:'#332332',pants:'#e3dce2',skin:'#e9b89b'}
];
export function streetAvatar(index=0){
 index=Math.max(0,Math.min(5,Math.trunc(Number(index)||0)));
 const cfg=looks[index%6],g=new T.Group(),mats=new Map();
 function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}));return mats.get(c);}
 function mesh(geo,c,p,x,y,z){const o=new T.Mesh(geo,material(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function ball(p,x,y,z,sx,sy,sz,c){const o=mesh(new T.SphereGeometry(1,20,14),c,p,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function tube(p,x,y,z,top,bottom,h,c){return mesh(new T.CylinderGeometry(top,bottom,h,20),c,p,x,y,z);}
 function line(p,points,r,c){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(curve,16,r,6,false),c,p,0,0,0);}
 function torus(p,x,y,z,r,t,c){return mesh(new T.TorusGeometry(r,t,8,28),c,p,x,y,z);}
 const skin=cfg.skin,dark='#202b40',cream='#f3eee4',hair=cfg.hair;
 // Soft tailored jacket profile, with room for an undershirt and layered hem.
 const profile=[[0,0],[.26,0],[.34,.08],[.37,.35],[.43,.65],[.35,.85],[.2,.95],[0,.95]].map(([r,y])=>new T.Vector2(r,y));
 const torso=mesh(new T.LatheGeometry(profile,28),cfg.accent,g,0,1.35,0);torso.scale.z=.66;
 line(g,[[0,1.46,.245],[0,1.85,.255],[0,2.18,.20]],.012,cream);
 const collar=torus(g,0,2.28,0,.155,.035,cream);collar.rotation.x=Math.PI/2;
 for(const sign of [-1,1]){line(g,[[sign*.1,2.17,.30],[sign*.12,1.9,.32],[sign*.13,1.46,.29]],.013,'#e9e9ea');}
 tube(g,0,1.39,0,.34,.34,.10,dark).scale.z=.72;
 tube(g,0,2.31,0,.125,.14,.25,skin);
 ball(g,0,2.66,.015,.285,.365,.26,skin);
 
 for(const sign of [-1,1]){ball(g,sign*.28,2.64,.015,.06,.095,.055,skin);ball(g,sign*.112,2.69,.248,.057,.031,.014,'#fff9f2');ball(g,sign*.11,2.687,.27,.023,.028,.008,'#343344');ball(g,sign*.10,2.697,.28,.009,.012,.006,'#ffffff');line(g,[[sign*.06,2.78,.252],[sign*.115,2.8,.254],[sign*.18,2.775,.229]],.014,hair);}
 ball(g,0,2.61,.267,.038,.058,.041,skin);line(g,[[-.064,2.52,.245],[0,2.505,.259],[.064,2.52,.245]],.009,'#985e5c');
 // Sculpted hair cap and overlapping curved locks.
 const cap=mesh(new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.59),hair,g,0,2.7,-.035);cap.scale.set(.31,.37,.28);
 for(let j=0;j<7;j++){const x=-.25+j*.078;const lock=ball(g,x,2.88+Math.sin(j)*.035,.16,.085,.12,.09,hair);lock.rotation.z=-.35+j*.09;}
 if(index===1){ball(g,0,2.91,-.27,.15,.16,.15,hair);const tail=ball(g,0,2.54,-.36,.16,.4,.15,hair);tail.rotation.x=-.3;torus(g,0,2.86,-.29,.11,.025,cfg.accent);}
 if(index===3){for(const sign of [-1,1]){ball(g,sign*.25,2.43,-.08,.15,.45,.19,hair);line(g,[[sign*.30,2.35,-.02],[sign*.31,2.12,.02],[sign*.23,1.98,.04]],.075,hair);}const band=torus(g,0,2.25,.03,.23,.045,dark);band.rotation.x=Math.PI/2;for(const sign of [-1,1])ball(g,sign*.24,2.24,.1,.08,.12,.09,cfg.accent);}
 if(index===5)for(const sign of [-1,1]){ball(g,sign*.245,2.59,-.06,.1,.28,.19,hair);line(g,[[sign*.26,2.76,.15],[sign*.27,2.61,.2],[sign*.26,2.44,.12]],.045,hair);} 
 if(index===4){const hat=mesh(new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.55),cfg.accent,g,0,2.79,-.04);hat.scale.set(.33,.37,.30);const brim=torus(g,0,2.79,-.04,.302,.045,cfg.accent);brim.rotation.x=Math.PI/2;ball(g,0,3.13,-.04,.07,.09,.07,cfg.accent);}
 if(index===2){for(const sign of [-1,1]){torus(g,sign*.12,2.69,.284,.078,.012,dark);}line(g,[[-.04,2.7,.286],[0,2.715,.29],[.04,2.7,.286]],.01,dark);}
 const limbs=[];
 for(const sign of [-1,1]){const leg=new T.Group();leg.position.set(sign*.19,1.38,0);g.add(leg);tube(leg,0,-.32,0,.18,.15,.66,cfg.pants);ball(leg,0,-.64,.015,.15,.16,.16,cfg.pants);tube(leg,0,-.9,.02,.15,.13,.52,cfg.pants);const pocket=ball(leg,sign*.13,-.38,.035,.055,.15,.12,cfg.pants);tube(leg,0,-1.17,.02,.13,.13,.08,dark);ball(leg,0,-1.23,.10,.17,.12,.29,cream);ball(leg,0,-1.16,.05,.14,.12,.19,cfg.accent);ball(leg,0,-1.30,.1,.17,.045,.28,'#d4dce5');for(let j=0;j<3;j++)line(leg,[[-.09,-1.12-j*.015,.11+j*.04],[.09,-1.12-j*.015,.11+j*.04]],.012,cream);limbs.push(leg);}
 for(const sign of [-1,1]){const arm=new T.Group();arm.position.set(sign*.42,2.12,0);g.add(arm);ball(arm,sign*.06,-.13,0,.165,.20,.165,index===2?cream:cfg.accent);tube(arm,sign*.06,-.35,0,.165,.135,.5,index===2?cream:cfg.accent);ball(arm,sign*.06,-.59,.01,.135,.14,.135,index===2?cream:cfg.accent);tube(arm,sign*.06,-.76,.02,.13,.11,.31,index===2?cream:cfg.accent);tube(arm,sign*.06,-.93,.02,.115,.11,.08,cream);ball(arm,sign*.06,-1.04,.02,.10,.14,.085,skin);ball(arm,sign*-.01,-1.01,.07,.045,.07,.04,skin);arm.rotation.z=sign*.06;limbs.push(arm);}
 // Merge each articulated group by material; retain independently animated limbs.
 for(const parent of [g,...limbs]){parent.updateMatrixWorld(true);const groups=new Map();for(const o of [...parent.children]){if(!o.isMesh)continue;o.updateMatrix();const geo=o.geometry.clone().applyMatrix4(o.matrix);if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(geo);parent.remove(o);o.geometry.dispose();}for(const [mat,geos]of groups){const o=new T.Mesh(mergeGeometries(geos),mat);o.castShadow=o.receiveShadow=true;parent.add(o);geos.forEach(v=>v.dispose());}}
 g.userData.limbs=limbs;g.userData.street=true;return g;
}
