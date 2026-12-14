const assert=require('node:assert/strict'),M=require('./math'),V=require('./voice');
const x=rows=>M.analyze(rows).cross.map(M.position);
assert.deepEqual(x(M.examples[0]),['3.75']);
assert.deepEqual(x(M.examples[1]),[]);
assert.equal(M.analyze(M.examples[1]).gaps[0].swapped,true);
assert.deepEqual(x([[50,55],[60,55],[70,55],[40,55]]),['1.5','3.5']);
assert.deepEqual(x([[5,0],[5,0],[5,0],[0,15]]),['3.25']);
assert.deepEqual(x([[7,0],[0,43]]),['1.14']);
assert.deepEqual(x([[9,0],[0,16]]),['1.36']);
const pairs=ds=>ds.map(d=>d===null?[null,0]:[Math.max(d,0),Math.max(-d,0)]);
for(const ds of [[3,0,-3],[3,0,3]]){
 const r=M.analyze(pairs(ds));assert.deepEqual(r.ties,[[2,2]]);assert.equal(r.cross.length,0);
}
assert.deepEqual(x(pairs([2,-2,2])),['1.5','2.5']);
assert.deepEqual(M.analyze(pairs([0,0,0,null,0,0])).ties,[[1,3],[5,6]]);
let decimal=0,proper=0;
for(let l=1;l<=100;l++)for(let r=1;r<=100;r++){
 const c=M.analyze([[l,0],[0,r]]).cross[0];
 assert.equal(c.ratio[0]*(l+r),l*c.ratio[1]);
 for(let i=1;i<=23;i++){
   c.start=i;
   const s=M.position(c);
   if(10000*l%(l+r)===0){
     const k=l*10000/(l+r);
     const expected=i+'.'+String(k).padStart(4,'0').replace(/0+$/,'');
     assert.equal(s,expected);decimal++;
   }else{
     const m=s.match(/^(\d+) \+ (\d+)\/(\d+)$/);
     assert(m);assert.equal(+m[1],i);assert.equal(m[2]*(l+r),m[3]*l);proper++;
   }
 }
}
let count=0,repaired=0,caught=0;
const alphabet=[[0,0],[0,1],[1,0],[1,1],[0,null],[1,null],[null,0],[null,1],[null,null]];
// Brute force all 2- through 5-sample binary score charts with missing observations.
// At each complete interval, a strict intersection can only be the exact midpoint.
for(let len=2;len<=5;len++)for(let code=0;code<9**len;code++){
 const rows=Array.from({length:len},(_,i)=>alphabet[Math.floor(code/9**i)%9]);
 const r=M.analyze(rows);let expected=[],equal=[],missing=[];
 rows.forEach(([a,b],i)=>{
   if(a===null||b===null)missing.push(i+1);
   else if(a===b)equal.push(i+1);
   else if(i>0&&rows[i-1][0]===b&&rows[i-1][1]===a)expected.push(i+.5);
 });
 const unwrap=blocks=>blocks.flatMap(([l,h])=>Array.from({length:h-l+1},(_,i)=>l+i));
 assert.deepEqual(r.cross.map(c=>Number(M.position(c))),expected);
 assert.deepEqual(unwrap(r.ties),equal);
 assert.deepEqual(unwrap(r.gaps.map(g=>[g.lo,g.hi])),missing);
 count++;
 // Naive foil removes all incomplete rows and reconnects the remaining lines.
 const filtered=rows.filter(([a,b])=>a!==null&&b!==null);
 const naive=M.analyze(filtered);
 if(naive.cross.length>r.cross.length)repaired++;
 if(r.gaps.some(g=>g.swapped))caught++;
}
assert.equal(caught,repaired);
for(const bad of ['-1,3','1,2,3','?,','x,y','NaN,4','1.1,0','\n','3,101','01,5','1e2,0','<script>,1']){
 assert.throws(()=>M.parse('1,2\n'+bad+'\n2,3'));
}
assert.throws(()=>M.parse('0,0\n'.repeat(25)));
assert.equal(M.parse('0,0\r\n'.repeat(24)).length,24);
assert.deepEqual(M.parse(' ?,0\r\n 0, 100\n'),[[null,0],[0,100]]);
let peak=0,maxHzError=0;
for(let v=0;v<=100;v++){
 const f=V.pitch(v);assert.equal(f,220*2**(v/50));if(v)assert(f>V.pitch(v-1));
 const buf=V.render([v,v]);assert.equal(buf.length,22080);
 for(const sample of buf){assert(Number.isFinite(sample));peak=Math.max(peak,Math.abs(sample))}
 for(const start of [0,Math.round(V.rate*V.slot)]){
   let z=[];
   for(let i=1;i<.33*V.rate;i++)if(buf[i-1+start]<0&&buf[i+start]>=0)z.push(i);
   const hz=(z.length-1)*V.rate/(z.at(-1)-z[0]);maxHzError=Math.max(maxHzError,Math.abs(hz-f));
   assert(Math.abs(hz-f)<.15);
 }
}
assert(peak<1);
assert.equal(V.pitch(null),null);
for(const j of [0,1]){
 const off=Math.round(j*V.slot*V.rate),buf=V.render([null,null]);
 const windows=[[0,.05,true],[.06,.1,false],[.11,.15,true],[.17,.39,false]];
 for(const [s,e,sound] of windows)assert.equal(buf.slice(off+s*V.rate,off+e*V.rate).some(x=>x!==0),sound);
}
assert.notDeepEqual(V.render([null,null]),V.render([0,0]));
assert.notDeepEqual(V.render([50,50]).slice(0,7800),V.render([50,50]).slice(10080,17880));
console.log({count,repaired,caught,decimal,proper,peak,maxHzError});

if(process.argv.includes('--notes')){
 for(const [sheet,rows] of M.examples.entries())rows.forEach((pair,i)=>pair.forEach((v,j)=>{
   const seconds=(i*V.beat+j*V.slot).toFixed(2),hz=V.pitch(v);
   console.log([sheet+1,i+1,seconds,j?'B':'A',hz===null?'knock':j?'reed':'pluck',hz===null?'?':hz.toFixed(4)].join(','));
 }));
}
