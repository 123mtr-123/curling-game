import {X,hack,clamp,power,presets,dt,thinkTicks} from './config.js'
import {speed} from './physics.js'
import {game,next,deliver,advance,manualSweep,learn} from './match.js'
import {LEVELS,setupChallenge} from './challenges.js'
import {tutorialStep} from './confirm.js'
import {scene} from './scenes.js'
import {choose} from './skip.js'
import {draw} from './overlays.js'
import * as sound from './sound.js'

const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const status=document.querySelector('#status')
const query=new URLSearchParams(location.search)
const seed=Number(query.get('seed')??Date.now())
let practiceRound=0
let g=scene(query.get('shot'),seed)
let frozen=query.get('shot')==='play'
let timeScale=1
let dragStart
let held=false,drag=false,thinking=0,delay=0

function read(k){
  try{return Number(localStorage.getItem('northstar.'+k))||0}catch{return 0}
}

function save(k,v){
  try{localStorage.setItem('northstar.'+k,v)}catch{}
}
let muted=!!read('mute')

function announce(text){status.textContent=text}

function reset(mode){
  const ends=g.ends
  if(mode==='menu'||mode==='challenges'){
    g=scene('start',seed,g.level)
    g.ends=ends
    if(mode==='challenges'){
      g.phase=mode
      g.challengeStars=Object.fromEntries(LEVELS.map(({id})=>[id,read('challenge.'+id)]))
    }
  }else{
    const practice=['scored','free','tutorial'].includes(mode)
    g=game(mode==='scored'?seed+practiceRound++:seed,g.level,practice?mode:false,ends)
    if(typeof mode==='number')setupChallenge(g,mode)
  }
  held=drag=false;thinking=delay=0
  announce(mode==='menu'?'Main menu':mode==='challenges'?'Choose a challenge':g.team+' throws first')
}
const aiming=()=>g.phase==='aim'&&g.team==='RED'&&!g.rules&&!g.paused&&g.ghost==null

function action(id){
  sound.click()
  if(id==='f'){timeScale=timeScale===4?1:timeScale*2;return}
  if(id==='m'){muted=!muted;save('mute',+muted);return}
  if(id==='menu'){reset(id);return}
  const t = tutorialStep(g, id)
  if (t === 'tutorial') { reset('tutorial'); return }
  if (t === 'confirm') { g.confirmTutorial = true; return }
  if (t === 'dismiss') { g.confirmTutorial = false; return }
  if (t === 'ignore') return
  if(id==='resume'||(g.rules&&['h','escape','enter'].includes(id))){
    if(g.rules)g.rules=false
    else g.paused=false
    return
  }
  if(id==='h'&&!g.rules){g.rules=true;held=drag=false;return}
  if(g.rules)return
  if(['p','escape'].includes(id)&&['aim','slide'].includes(g.phase)){
    g.paused=!g.paused;held=drag=false;return
  }
  if(g.paused)return
  if(id==='r'&&g.replay&&g.phase!=='slide'){
    g.ghost=g.ghost==null?0:null;drag=false;return
  }
  if(g.ghost!=null)return
  if(g.phase==='challenges'){
    if(id==='escape'||id==='back')reset('menu')
    else if(['1','2','3'].includes(id))reset(Number(id))
    return
  }
  if(g.phase==='over'&&g.challenge&&id==='retry'){reset(g.challenge.id);return}
  if((g.phase==='title'||(g.phase==='over'&&g.challenge))&&['c','challenges'].includes(id)){
    reset('challenges');return
  }
  if(g.phase==='title'){
    const lengths=[1,3,5,8]
    if(id==='l')g.ends=lengths[(lengths.indexOf(g.ends)+1)%lengths.length]
    if(id.startsWith('ends'))g.ends=Number(id.at(-1))
    if(id.startsWith('level'))g.level=+id.at(-1)
    if(['1','2','3','4'].includes(id))g.level=Number(id)-1
    if(['match','enter'].includes(id))reset('match')
    if(['t','practice'].includes(id))reset('scored')
    if(['v','free'].includes(id))reset('free')
    return
  }
  if(g.phase==='summary'&&['enter','next'].includes(id)){next(g);return}
  if(g.phase==='over'&&id==='enter'){reset('menu');return}
  if(!aiming())return
  const s=g.shot
  if(id.startsWith('preset'))id=String(1+Number(id.at(-1)))
  if(g.tutorial){
    if(id==='1'&&g.tutorial.step===2)learn(g,'draw')
    else if(g.tutorial.step!==3||![' ','throw'].includes(id))return
  }
  if(['1','2','3'].includes(id))s.p=presets[Number(id)-1]
  if(['q','out'].includes(id))s.turn=-1
  if(['e','in'].includes(id))s.turn=1
  if(['a','arrowleft'].includes(id))s.aim=clamp(s.aim-.009,-.68,.68)
  if(['d','arrowright'].includes(id))s.aim=clamp(s.aim+.009,-.68,.68)
  if(['w','arrowup'].includes(id))s.p=clamp(s.p+1,15,100)
  if(['s','arrowdown'].includes(id))s.p=clamp(s.p-1,15,100)
  if (id === ' ' || id === 'throw') {
    delay = 0
    deliver(g)
    announce('RED sliding. Hold Space to sweep.')
  }
}

function wake(){
  if(frozen){frozen=false;held=false}
  sound.unlock()
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(e.repeat&&k===' '&&g.tutorial&&g.phase==='slide'&&!g.paused&&!g.rules){
    held=true
    return
  }
  if(e.repeat&&!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
  e.preventDefault();wake()
  if(k===' '&&g.phase==='slide'&&!g.paused&&!g.rules)held=true
  else action(k)
})
window.addEventListener('keyup',e=>{if(e.key===' ')held=false})

function pointer(e){
  const r=canvas.getBoundingClientRect()
  const x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height
  const id=g.buttons?.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.id
  return {x,y,id}
}

function aim({x,y}){
  const depth=Math.max(80,hack-y)
  g.shot.aim=clamp(Math.atan2(x-X,depth),-.68,.68)
  g.shot.p=clamp(power(Math.hypot(x-X,depth)),15,100)
}
canvas.onpointerdown=e=>{
  wake()
  const p=pointer(e)
  if(p.id){action(p.id);return}
  if(g.rules||g.paused||g.ghost!=null||Math.abs(p.x-X)>270)return
  canvas.setPointerCapture(e.pointerId)
  if(aiming()&&(!g.tutorial||g.tutorial.step===1)){drag=true;dragStart=p;aim(p)}
  else if(g.phase==='slide')held=true
}
canvas.onpointermove=e=>{
  const p=pointer(e)
  g.hover=p.id
  canvas.style.cursor=p.id?'pointer':aiming()?'crosshair':'default'
  if(drag&&aiming())aim(p)
}
canvas.onpointerup=e=>{
  if(drag&&aiming()){
    const p=pointer(e)
    aim(p)
    if(!g.tutorial)action('throw')
    else if(Math.hypot(p.x-dragStart.x,p.y-dragStart.y)>2)learn(g,'drag')
  }
  drag=held=false
}
canvas.onpointercancel=()=>{held=drag=false}

function pause(){
  if(!frozen&&['slide','aim'].includes(g.phase))g.paused=true
  held=drag=false;sound.mix(muted,0,false)
}
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}


function tick(){
  if(g.ghost!=null){
    g.ghost+=1/3
    if(g.ghost>=g.replay.path.length)g.ghost=null
    return
  }
  if(delay>0){delay--;return}
  if(g.phase==='aim'&&g.team==='BLUE'){
    if(!g.plan){
      g.shot=choose(g);g.plan=g.shot.kind
      announce('BLUE skip: '+g.plan)
      thinking = thinkTicks
    }
    if(--thinking<=0)deliver(g)
  }else if(g.phase==='slide'){
    const result=advance(g,held)
    if(g.flight.impact>8)sound.hit(g.flight.impact)
    if(result){
      held=false;delay=45
      announce(g.history[0].team+' '+result+'. '+(g.phase==='aim'?g.team+' to throw':g.phase))
      if(g.banner||g.phase!=='aim')sound.chime()
      if(g.phase==='over'&&!g.tutorial){
        const k=g.challenge?'challenge.'+g.challenge.id:g.practice?'scoredPractice':'best'
        save(k,Math.max(read(k),g.challengeResult?.stars??(g.practice?g.points:g.score.RED)))
      }
    }
  }
}
let last=performance.now(),carry=0

function frame(now){
  carry+=Math.min(.08,(now-last)/1000)*timeScale;last=now
  const run=!frozen&&!g.paused&&!g.rules
  while(carry>=dt){if(run)tick();carry-=dt}
  const moving=run&&g.phase==='slide'
  sound.mix(muted,moving?speed(g.flight.a):0,moving&&manualSweep(g,held))
  g.touch=navigator.maxTouchPoints>0
  g.speed=timeScale
  g.muted=muted;g.best=read('best');g.record=read('scoredPractice')
  draw(c,g)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__shotReady=true}))
