(()=>{
 const el=id=>document.getElementById(id);
 const A=Plot,V=DuetVoice,print=(id,v)=>el(id).textContent=v;
 let base=A.examples[0],rows,findings,index=0,mask=-1,active=null,range;
 const draw=scoreGraph(el('score'),move);
 function voiceOff(){
   V.stop();active=null;
   print('play','▶ Play all');print('pair','Play pair');print('jump',range.title);
 }
 function speak(id,start,end,announceEnd=true){
   const stop=active===id;
   voiceOff();
   if(stop)return;
   print('error','');
   active=id;print(id,'■ Stop');
   V.play(rows.slice(start,end+1),k=>point(start+k),()=>{
     point(end);
     if(announceEnd)print('live','Playback ended. '+A.label(rows[index],index+1));
     voiceOff();
   },()=>{voiceOff();print('error','Audio unavailable. Use the slider or inspect the table.');});
 }
 function point(i){
   index=i;const row=rows[index],pos=i+1;
   print('now','Sample '+pos);print('position',pos+' / '+rows.length);
   print('a',A.show(row[0]));print('b',A.show(row[1]));print('lead',A.outcome(row));
   const dial=el('dial');
   const text=A.label(row,pos);
   dial.value=pos;dial.setAttribute('aria-valuetext',text);
   if(el('sampleReadout').textContent!==text)print('sampleReadout',text);
   el('prev').disabled=!index;el('next').disabled=pos===rows.length;
   draw(rows,index);
 }
 function move(i){
   voiceOff();point(i);
   print('live',el('sampleReadout').textContent);
   if(el('listen').checked)speak('pair',index,index,false);
 }
 function crossing(c){
   return 'A minus B goes from '+A.signed(c.left)+' to '+A.signed(c.right)+' between samples '+c.start+' and '+(c.start+1)+'. The straight lines meet at '+A.position(c)+'.';
 }
 function gap(g){
   const where=g.lo===g.hi?'sample '+g.lo:'samples '+g.lo+'–'+g.hi;
   return (g.swapped?'Different leaders surround ':'Data is missing at ')+where+'. '+(g.swapped?'The gap leaves the crossing location unknown.':'No comparison across the gap.');
 }
 function tie([l,h]){
   return l===h?'Scores tie at sample '+l+'.':'Lines coincide from sample '+l+' to '+h+'.';
 }
 function rowsOf(tag,data){
   const tr=document.createElement('tr');
   data.forEach(v=>{const cell=document.createElement(tag);cell.textContent=v;tr.append(cell)});
   return tr;
 }
 function describe(){
   const {cross,ties,gaps,diff}=findings;
   print('answer',cross.length?cross.length+' strict crossing'+(cross.length===1?'':'s'):'No strict crossing shown');
   let segment;
   if(cross.length){
     print('reason',crossing(cross[0])+(gaps.length?' Gaps also present.':''));
     segment=[cross[0].start,cross[0].start+1];
   }else if(gaps.length){
     const g=gaps[0];print('reason',gap(g));segment=[Math.max(1,g.lo-1),Math.min(rows.length,g.hi+1)];
   }else if(ties.length){
     const [l,h]=ties[0];print('reason',tie(ties[0])+' A tie on a sample is counted separately.');
     segment=[Math.max(1,l-1),Math.min(rows.length,h+1)];
   }else{
     print('reason','The same series leads at every sample.');segment=[1,rows.length];
   }
   range={title:'Hear '+segment.join('–'),from:segment[0]-1,to:segment[1]-1};
   const area=el('details');area.replaceChildren();
   const line=txt=>{const p=document.createElement('p');p.textContent=txt;area.append(p)};
   line('Compare A minus B at adjacent complete samples. A strict crossing needs opposite nonzero signs. Its position is the left sample number plus the absolute left difference divided by the sum of both absolute differences.');
   cross.forEach(c=>line(crossing(c)+' '+c.start+' + '+Math.abs(c.left)+' / '+(Math.abs(c.left)+Math.abs(c.right))+' = '+A.position(c)+'.'));
   ties.forEach(t=>line(tie(t)));gaps.forEach(g=>line(gap(g)));
   line('The pluck plays first. The reed follows 0.42 s later. Each pair lasts 0.92 s. Frequency in Hz equals 220 × 2 raised to the power of (score / 50). A knock replaces a missing note.');
   const table=document.createElement('table');table.setAttribute('aria-label','Values and audio frequencies');
   table.append(rowsOf('th',['Step','A','B','A−B','A Hz','B Hz']));
   rows.forEach(([a,b],i)=>table.append(rowsOf('td',[i+1,A.show(a),A.show(b),A.signed(diff[i]),
     ...[a,b].map(v=>v===null?'Knock':V.pitch(v).toFixed(1))])));
   area.append(table);
 }
 function refresh(i,notify=true){
   rows=base.map(([a,b],k)=>[a,k===mask?null:b]);
   findings=A.analyze(rows);
   describe();voiceOff();el('dial').max=rows.length;
   point(i);print('times',rows.length+' samples');
   const j=mask>=0?mask:findings.cross.length?findings.cross[0].start:base.findIndex(r=>r[1]!==null);
   el('toggle').hidden=j<0;
   print('toggle',mask>=0?'Restore B'+(j+1):'Hide B'+(j+1));
   print('experiment',j<0?'Enter a B score to try the exercise.':mask>=0?'The double knock marks the gap. Can you still locate a crossing?':'What happens to the evidence if B at sample '+(j+1)+' disappears?');
   el('toggle').onclick=()=>{mask=mask<0?j:-1;refresh(j)};
   if(notify)print('live',A.label(rows[i],i+1)+' '+el('answer').textContent+'. '+el('reason').textContent);
 }
 el('dial').oninput=e=>move(Number(e.target.value)-1);
 el('prev').onclick=()=>move(index-1);el('next').onclick=()=>move(index+1);
 el('pair').onclick=()=>speak('pair',index,index);
 el('play').onclick=()=>speak('play',0,rows.length-1);
 el('jump').onclick=()=>speak('jump',range.from,range.to);
 el('example').onchange=e=>{
   const i=e.target.selectedIndex;base=A.examples[i]||custom;mask=-1;refresh(0);
 };
 let custom;
 el('help').onclick=()=>{voiceOff();el('guide').showModal()};
 el('edit').onclick=()=>{
   voiceOff();print('invalid','');
   el('raw').value=rows.map(pair=>pair.map(A.show).join(',')).join('\n');
   el('input').showModal();el('raw').focus();
 };
 el('cancel').onclick=()=>el('input').close();
 el('apply').onclick=()=>{
   try{custom=A.parse(el('raw').value)}
   catch(e){print('invalid',e.message);el('raw').focus();return}
   base=custom;mask=-1;
   if(el('example').options.length===A.examples.length)el('example').add(new Option('My scores'));
   el('example').selectedIndex=A.examples.length;
   el('input').close();refresh(0);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)voiceOff()});
 refresh(0,false);
 new ResizeObserver(()=>draw(rows,index)).observe(el('score'));
})();
