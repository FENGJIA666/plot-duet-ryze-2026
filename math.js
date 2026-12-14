// Scores are integers. The sample index is one based in every output.
const Plot=(()=>{
  const overtake=[[18,82],[24,69],[35,53],[56,50],[72,45],[80,33],[73,45],[86,25]];
  const examples=[
    overtake,
    overtake.map(([a,b],i)=>[a,i===3?null:b]),
    [[59,20],[64,50],[63,63],[67,45],[90,36]],
    [[20,65],[35,60],[50,50],[62,62],[80,34]],
    [[49,51],[50,51],[51,50],[52,51],[53,53],[49,50]]
  ];
  function parse(input){
    if(typeof input!=='string'||input.length>1024)throw Error('Use up to 1,024 characters.');
    const lines=input.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n');
    if(lines.length<2||lines.length>24)throw Error('Use 2–24 rows.');
    return lines.map((line,i)=>{
      const cells=line.split(',').map(x=>x.trim());
      if(cells.length!==2||cells.some(x=>! /^(?:0|[1-9]\d?|100|\?)$/.test(x)))
        throw Error('Row '+(i+1)+' needs two whole scores, 0–100 or ?, separated by a comma. Remove blank rows and leading zeros.');
      return cells.map(x=>x==='?'?null:Number(x));
    });
  }
  const gap=pair=>pair.some(x=>x===null);
  const difference=pair=>gap(pair)?null:pair[0]-pair[1];
  const signed=x=>x===null?'Unknown':x>0?'+'+x:String(x);
  const show=x=>x===null?'?':String(x);
  function outcome(pair){
    const d=difference(pair);
    if(d===null)return 'Cannot compare.';
    if(d===0)return 'Equal scores.';
    return (d>0?'A':'B')+' leads by '+Math.abs(d)+'.';
  }
  const label=(pair,pos)=>'Sample '+pos+'. A '+(pair[0]??'missing')+'. B '+(pair[1]??'missing')+'. '+outcome(pair);
  function groups(values,condition){
    const blocks=[];
    for(let i=0;i<values.length;i++)if(condition(values[i])){
      if(i&&condition(values[i-1]))blocks[blocks.length-1][1]=i+1;
      else blocks.push([i+1,i+1]);
    }
    return blocks;
  }
  function fraction(n,d){
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const g=gcd(n,d);return [n/g,d/g];
  }
  function position(x){
    const [n,d]=x.ratio;
    // Give an exact terminating decimal or an exact mixed fraction.
    return 10000%d===0?String((x.start*d+n)/d):x.start+' + '+n+'/'+d;
  }
  function analyze(rows){
    const diff=rows.map(difference),cross=[];
    for(let i=1;i<rows.length;i++){
      const a=diff[i-1],b=diff[i];
      if(a===null||b===null||a*b>=0)continue;
      const ratio=fraction(Math.abs(a),Math.abs(a-b));
      cross.push({start:i,ratio,left:a,right:b});
    }
    const ties=groups(diff,v=>v===0);
    const gaps=groups(diff,v=>v===null).map(([lo,hi])=>({
      lo,hi,swapped:lo>1&&hi<diff.length&&diff[lo-2]*diff[hi]<0
    }));
    return {diff,cross,ties,gaps};
  }
  return {examples,parse,analyze,show,outcome,label,position,signed};
})();
if(typeof module!=='undefined')module.exports=Plot;
