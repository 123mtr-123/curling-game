let context,master,slide,brush

function noise(cutoff){
  const filter=context.createBiquadFilter()
  filter.frequency.value=cutoff
  const src=context.createBufferSource()
  src.buffer=context.createBuffer(1,context.sampleRate,context.sampleRate)
  const data=src.buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  src.loop=true
  const gain=context.createGain()
  gain.gain.value=0
  src.connect(filter).connect(gain).connect(master)
  src.start()
  return gain.gain
}

export function unlock(){
  if(!window.AudioContext)return
  if(!context){
    context=new AudioContext()
    master=context.createGain()
    master.connect(context.destination)
    slide=noise(900);brush=noise(5800)
  }
  if(context.state==='suspended')context.resume()
}

export function mix(muted,speed,sweeping){
  if(!context)return
  const t=context.currentTime
  master.gain.value=muted?0:.6
  slide.setTargetAtTime(speed/1400,t,.04)
  brush.setTargetAtTime(sweeping?.15+.09*Math.sin(t*32):0,t,.016)
}

function note(freq,duration,volume,delay=0){
  if(!context)return
  const osc=context.createOscillator(),amp=context.createGain()
  const start=context.currentTime+delay
  osc.frequency.value=freq
  amp.gain.setValueAtTime(volume,start)
  amp.gain.exponentialRampToValueAtTime(.001,start+duration)
  osc.connect(amp).connect(master)
  osc.start(start);osc.stop(start+duration)
}
export const click=()=>note(720,.06,.13)

export function hit(v){
  note(174,.14,Math.min(.8,v/330))
  note(735,.042,Math.min(.35,v/650))
}
export const chime=()=>[523,659,784].forEach((n,i)=>note(n,.48,.28,i*.13))
