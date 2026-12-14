// One sample is a two-note measure. The same tuning is used for all charts.
// PCM is generated locally after a user gesture. No audio files or microphone.
const DuetVoice = (()=>{
  const beat=.92, slot=.42, attack=.012, length=.355, rate=24000;
  const pitch = value => value===null ? null : 220 * 2 ** (value/50);
  function render(pair) {
    const block = new Float32Array(Math.round(rate*beat));
    for (let j=0;j<2;j++) {
      const f=pitch(pair[j]), offset=Math.round(rate*slot*j);
      if(f===null) {
        // A dry double knock, never a pitched score of zero.
        let seed=901;
        for(const start of [0,.105]) for(let i=0;i<rate*.054;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          block[offset+Math.round(rate*start)+i]=(seed/2147483648-1)*.39*Math.exp(-i/(rate*.014));
        }
        continue;
      }
      for(let i=0;i<rate*length;i++){
        const t=i/rate,w=2*Math.PI*f*t;
        const tone = j===0
          ? Math.sin(w)+.48*Math.sin(2*w)*Math.exp(-17*t)
          : Math.sin(w)+.32*Math.sin(3*w)+.15*Math.sin(5*w);
        const env=Math.min(1,t/attack,(length-t)/.05)*Math.exp(-(j===0?5.5:2.2)*t);
        block[offset+i]=.28*tone*env;
      }
    }
    return block;
  }
  let context,src,session=0;
  function stop(){
    session++;
    if(src){src.onended=null;src.stop();src.disconnect();src=null}
  }
  async function play(rows,onbeat,done,error){
    stop();
    const run=session;
    try{
      context??=new AudioContext();
      await context.resume();
      if(run!==session)return;
      const audio=context.createBuffer(1,Math.round(rows.length*rate*beat),rate);
      rows.forEach((r,i)=>audio.copyToChannel(render(r),0,Math.round(i*rate*beat)));
      src=context.createBufferSource();
      src.buffer=audio;
      src.connect(context.destination);
      const begin=context.currentTime;
      src.onended=()=>{if(run===session){stop();done()}};
      src.start();
      let last=-1;
      function draw(){
        if(run!==session)return;
        const i=Math.min(rows.length-1,Math.floor((context.currentTime-begin)/beat));
        if(last!==i){onbeat(i);last=i}
        requestAnimationFrame(draw);
      }
      draw();
    }catch(e){if(run===session){stop();error()}}
  }
  return {play,stop,render,pitch,beat,slot,rate};
})();
if(typeof module!=='undefined')module.exports=DuetVoice;
