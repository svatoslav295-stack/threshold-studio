/* Threshold Studio — MIT. Dependency-free, shared by the browser and Node CLI. */
(function(root){
'use strict';
const TILES={
'#':{name:'Concrete',solid:true,color:'#58626d'},'B':{name:'Brick',solid:true,color:'#8c6655'},'Y':{name:'Wallpaper',solid:true,color:'#95865f'},
'.':{name:'Floor',color:'#202c3b'},'S':{name:'Spawn',color:'#8ad4f2'},'X':{name:'Exit',color:'#77d6a8'},'F':{name:'Power cell',color:'#f4c578'},'N':{name:'Story note',color:'#b6a5ff'},'E':{name:'Entity',color:'#f17779'},'L':{name:'Lamp',color:'#d5e4f1'}
};
const SOLID=new Set(['#','B','Y']), dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const clone=o=>JSON.parse(JSON.stringify(o));
function random(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const isWall=(map,x,y)=>y<0||x<0||y>=map.length||x>=map[0].length||SOLID.has(map[y][x]);
const points=(map,t)=>map.flatMap((r,y)=>r.flatMap((v,x)=>v===t?[{x,y}]:[]));
const key=(x,y)=>y+':'+x;
function bfs(map,start){let q=[start],dist=new Map([[key(start.x,start.y),0]]),prev=new Map();for(let i=0;i<q.length;i++){let p=q[i];for(const [dx,dy]of dirs){let x=p.x+dx,y=p.y+dy,k=key(x,y);if(!isWall(map,x,y)&&!dist.has(k)){dist.set(k,dist.get(key(p.x,p.y))+1);prev.set(k,p);q.push({x,y});}}}return{dist,prev,q};}
function path(map,a,b){if(!a||!b||isWall(map,a.x,a.y)||isWall(map,b.x,b.y))return[];const{dist,prev}=bfs(map,a);if(!dist.has(key(b.x,b.y)))return[];let p=b,route=[p];while(p.x!==a.x||p.y!==a.y){p=prev.get(key(p.x,p.y));route.push(p)}return route.reverse()}
function validate(level){
const errors=[];if(!level||typeof level!=='object'||!Array.isArray(level.map))return{valid:false,errors:['Missing map array.'],reachable:0,route:[],cells:0};
const m=level.map,h=m.length,w=Array.isArray(m[0])?m[0].length:0;
if(h<7||h>49||w<7||w>49||m.some(r=>!Array.isArray(r)||r.length!==w))return{valid:false,errors:['Map must be a rectangular 7–49 cell grid.'],reachable:0,cells:0,route:[]};
if(m.some(r=>r.some(v=>typeof v!=='string'||!Object.hasOwn(TILES,v))))errors.push('Unknown tile.');
if(m.some((r,y)=>r.some((v,x)=>(x===0||y===0||x===w-1||y===h-1)&&!SOLID.has(v))))errors.push('Enclose every map edge with walls.');
let s=points(m,'S'),x=points(m,'X'),f=points(m,'F'),n=points(m,'N'),e=points(m,'E');
if(s.length!==1)errors.push('Place exactly one player spawn.');
if(x.length!==1)errors.push('Place exactly one exit.');
if(f.length>12)errors.push('Use at most 12 power cells.');
if(e.length>8)errors.push('Use at most 8 entities.');
const reach=s.length===1?bfs(m,s[0]).dist:new Map();
if(s.length===1&&[...x,...f,...n,...e].some(p=>!reach.has(key(p.x,p.y))))errors.push('An exit, item, note or entity is unreachable.');
let route=[],from=s[0],remaining=f.slice();if(!errors.length){while(remaining.length){let paths=remaining.map(p=>path(m,from,p));let i=paths.reduce((best,p,i)=>p.length<paths[best].length?i:best,0);route.push(...paths[i].slice(route.length?1:0));from=remaining.splice(i,1)[0]}route.push(...path(m,from,x[0]).slice(route.length?1:0))}
return{valid:!errors.length,errors,reachable:reach.size,cells:f.length,entities:e.length,notes:n.length,route,steps:Math.max(0,route.length-1)};
}
function clean(level){const c=clone(level);c.title=String(c.title||'Untitled project').slice(0,80);c.author=String(c.author||'').slice(0,80);c.intro=String(c.intro||'Restore power and find the exit.').slice(0,600);c.objective=String(c.objective||'Recover power cells and reach the exit.').slice(0,160);c.theme=['industrial','liminal','archive'].includes(c.theme)?c.theme:'industrial';c.notes=c.notes&&typeof c.notes==='object'&&!Array.isArray(c.notes)?Object.fromEntries(Object.entries(c.notes).filter(([k])=>/^\d+:\d+$/.test(k)).map(([k,v])=>[k,String(v).slice(0,600)])):{};c.enemySpeed=Math.max(.5,Math.min(3,Number(c.enemySpeed)||1.35));return c}
function generate(opts={}){
let w=Math.max(9,Math.min(39,Math.floor(Number(opts.width)||21)))|1,h=Math.max(9,Math.min(39,Math.floor(Number(opts.height)||15)))|1;
const rng=random(opts.seed||'threshold'),theme=opts.theme||'industrial',wall=theme==='liminal'?'Y':theme==='archive'?'B':'#',m=Array.from({length:h},()=>Array(w).fill(wall));
let stack=[{x:1,y:1}];m[1][1]='.';while(stack.length){let p=stack.at(-1),c=dirs.map(([dx,dy])=>({x:p.x+dx*2,y:p.y+dy*2})).filter(q=>q.x>0&&q.y>0&&q.x<w-1&&q.y<h-1&&SOLID.has(m[q.y][q.x]));if(!c.length){stack.pop();continue}let q=c[Math.floor(rng()*c.length)];m[(p.y+q.y)/2][(p.x+q.x)/2]='.';m[q.y][q.x]='.';stack.push(q)}
// Open occasional walls, and create small rooms without breaking the outer shell.
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(SOLID.has(m[y][x])&&rng()<.13&&((!isWall(m,x-1,y)&&!isWall(m,x+1,y))||(!isWall(m,x,y-1)&&!isWall(m,x,y+1))))m[y][x]='.';
for(let i=0;i<3;i++){let x=1+Math.floor(rng()*(w-4)),y=1+Math.floor(rng()*(h-4));for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)m[y+dy][x+dx]='.'}
const start={x:1,y:1};m[1][1]='S';const b=bfs(m,start);let candidates=b.q.filter(p=>p.x!==1||p.y!==1).sort((a,bp)=>b.dist.get(key(bp.x,bp.y))-b.dist.get(key(a.x,a.y)));
let exit=candidates.shift();m[exit.y][exit.x]='X';const notes={};
function assign(t,count){for(let i=0;i<count&&candidates.length;i++){let idx=Math.floor(rng()*candidates.length*.85),p=candidates.splice(idx,1)[0];m[p.y][p.x]=t;if(t==='N')notes[key(p.x,p.y)]=['The emergency generator is locked behind the old service doors.','The speakers keep repeating my name. Do not follow the voice.','If the lights die, walk. It hears footsteps.'][i%3];}}
assign('F',Math.max(0,Math.min(12,Number(opts.cells??3))));assign('N',2);assign('E',Math.max(0,Math.min(8,Number(opts.entities??1))));assign('L',Math.floor(w*h/28));
return clean({version:1,title:opts.title||'The Forgotten Sector',author:'',theme,map:m,notes,enemySpeed:1.35,intro:opts.intro||'The last maintenance crew vanished below an abandoned industrial station. Your radio has gone silent. Restore power and leave before the presence finds you.',objective:'Recover every power cell. Reach the extraction door.'});
}
const presets=[
{title:'The Forgotten Sector',seed:'sector-17',width:21,height:15,cells:3,entities:1,theme:'industrial',intro:'A sealed industrial facility beneath a fictional district of Kryvyi Rih has started broadcasting again. Find the missing power cells, read the maintenance logs, and get out.'},
{title:'Empty Offices',seed:'office-zero',width:17,height:13,cells:2,entities:1,theme:'liminal',intro:'The elevator stopped on a floor that does not exist. The lights hum; something walks behind the wallpaper.'},
{title:'The Cold Archive',seed:'cold-archive',width:25,height:17,cells:4,entities:2,theme:'archive',intro:'A forgotten records depot holds the answer to a missing crew. Recover the power cells before its watchers corner you.'}
];
function blank(w=15,h=11){w=Math.max(7,Math.min(49,Math.floor(w)));h=Math.max(7,Math.min(49,Math.floor(h)));let m=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));m[1][1]='S';m[h-2][w-2]='X';return clean({version:1,title:'Untitled project',map:m,notes:{}})}
function parse(text){let raw=JSON.parse(text);if(!raw||!Array.isArray(raw.map))throw Error('This is not a Threshold level.');raw.map=raw.map.map(r=>typeof r==='string'?[...r]:r);let v=validate(raw);if(!v.valid)throw Error(v.errors.join(' '));return clean(raw)}
function csv(level){return level.map.map(r=>r.map(t=>SOLID.has(t)?1:0).join(',')).join('\n')+'\n'}
const api={TILES,SOLID,clone,random,key,points,isWall,bfs,path,validate,generate,blank,clean,parse,csv,presets};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ThresholdCore=api;
})(typeof window!=='undefined'?window:globalThis);
