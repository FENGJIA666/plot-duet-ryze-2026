function scoreGraph(board,pick) {
  const ns='http://www.w3.org/2000/svg';
  let sx=0,step=1,n=0;
  function mark(tag,attrs,value){
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    if(value!==undefined)el.textContent=value;
    board.append(el);
  }
  function paint(rows,index){
    const w=board.clientWidth,h=board.clientHeight,top=14,bottom=h-28,pad=w<400?41:47;
    n=rows.length;sx=pad;step=(w-pad-16)/(n-1);
    const x=i=>pad+i*step,y=s=>bottom-(bottom-top)*s/100;
    board.setAttribute('viewBox',[0,0,w,h].join(' '));
    board.replaceChildren();
    const line=(x1,y1,x2,y2,stroke,width=1,dash='none')=>mark('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash});
    for(let i=0;i<=100;i+=25){
      line(pad-5,y(i),w-6,y(i),'var(--line)',1,i===0?'none':'2 4');
      mark('text',{x:pad-17,y:y(i)+4,'text-anchor':'end'},i);
    }
    const narrow=step<23;
    for(let i=0;i<n;i++){
      line(x(i),top,x(i),bottom,'var(--line)',1,'2 6');
      if(i===0||i===n-1||!narrow||(i%Math.ceil(25/step)===0&&x(n-1)-x(i)>18))
        mark('text',{x:x(i),y:bottom+20,'text-anchor':'middle'},i+1);
    }
    const width=Math.min(26,step*.86);
    mark('rect',{x:x(index)-width/2,y:1,width,height:bottom+5,fill:'var(--accent)',rx:4});
    line(x(index),top-9,x(index),bottom+4,'var(--ink)',1.2);
    for(let j=1;j>=0;j--){
      const stroke=j?'var(--b)':'var(--a)';
      rows.forEach((row,i)=>{
        if(i&&row[j]!==null&&rows[i-1][j]!==null)
          line(x(i-1),y(rows[i-1][j]),x(i),y(row[j]),stroke,j?4:3,j?'8 5':'none');
      });
      rows.forEach((row,i)=>{
        if(row[j]===null){
          const peer=row[1-j];
          const ty=peer===null?top+14+j*21:peer>50?bottom-12:top+14;
          mark('text',{x:Math.min(x(i),w-12),y:ty,'text-anchor':'middle',style:'fill:'+stroke+';font-weight:bold'},narrow?'?':(j?'B?':'A?'));
          return;
        }
        const cx=x(i),cy=y(row[j]),r=(narrow?3:5)+(i===index?1:0);
        if(j)mark('rect',{x:cx-r,y:cy-r,width:r*2,height:r*2,fill:stroke,stroke:'var(--white)','stroke-width':1,transform:'rotate(45 '+cx+' '+cy+')'});
        else mark('circle',{cx,cy,r:row[0]===row[1]?r+4:r,fill:row[0]===row[1]?'none':'var(--white)',stroke,'stroke-width':2.8});
      });
    }
  }
  board.addEventListener('click',event=>{
    const x=event.clientX-board.getBoundingClientRect().left;
    pick(Math.max(0,Math.min(n-1,Math.round((x-sx)/step))));
  });
  return paint;
}
