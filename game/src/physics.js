import {X,tee,hack,hog,back,house,radius as r,half,dt,friction,restitution,bend,distance} from './config.js'
import {sweptDrag, sweptCurl} from './config.js'
export const range=s=>Math.hypot(s.x-X,s.y-tee)
export function ringPoints(px){
  return px<=13?100:px<=39?80:px<=74?50:px<=house+r?20:0
}
export const counts=s=>range(s)<=house+r
export const guard=s=>s.y>tee&&s.y<hog&&!counts(s)
export const rock=(team,x,y)=>({team,x,y,vx:0,vy:0,turn:0,out:false,angle:0})
export const speed=s=>Math.hypot(s.vx,s.vy)

export function launch(stones,team,{aim,p,turn}){
  const a=rock(team,X,hack)
  const initial=Math.sqrt(2*friction*distance(p))
  Object.assign(a,{initial,turn,vx:initial*Math.sin(aim),vy:-initial*Math.cos(aim)})
  return {a,all:[...stones.map(s=>({...s})),a],frames:0,path:[],impact:0}
}

function glide(s,sweep){
  const v=speed(s)
  if(!v)return
  const drag = friction * (sweep ? sweptDrag : 1)
  const next = Math.max(0, v - drag * dt)
  // More rotation per second as the rock slows into the house.
  const turnRate = s.turn ? bend * s.turn * (1 - v / s.initial) ** 2 : 0
  const rotation = turnRate * dt * (sweep ? sweptCurl : 1)
  const heading=Math.atan2(s.vx,-s.vy)+rotation
  const d=(v+next)*dt/2
  s.x+=Math.sin(heading)*d
  s.y-=Math.cos(heading)*d
  s.vx=Math.sin(heading)*next
  s.vy=-Math.cos(heading)*next
  s.angle+=s.turn*dt*2
  if(s.y+r<hog)s.crossed=true
  if(s.y+r<back||Math.abs(s.x-X)+r>=half||s.y>hack+r)s.out=true
}

function contact(f,u,v){
  const dx=u.x-v.x,dy=u.y-v.y,d=Math.hypot(dx,dy)
  if(d>=2*r||!d)return
  const nx=dx/d,ny=dy/d
  const overlap=r-d/2
  u.x+=nx*overlap;u.y+=ny*overlap
  v.x-=nx*overlap;v.y-=ny*overlap
  const impulse=((v.vx-u.vx)*nx+(v.vy-u.vy)*ny)*(1+restitution)/2
  if(impulse<=0)return
  u.turn=v.turn=0
  u.vx+=impulse*nx;u.vy+=impulse*ny
  v.vx-=impulse*nx;v.vy-=impulse*ny
  f.impact=Math.max(impulse,f.impact)
  if(v===f.a){
    f.first??=f.all.indexOf(u)
    f.firstFrame??=f.frames
  }
}

export function step(f,sweep=false){
  f.frames++
  f.impact=0
  for(const s of f.all)if(!s.out)glide(s,s===f.a&&sweep)
  for(let i=0;i<f.all.length;i++){
    const u=f.all[i]
    if(u.out)continue
    for(let j=i+1;j<f.all.length;j++)if(!f.all[j].out)contact(f,u,f.all[j])
  }
  if(!f.a.out&&f.frames%3===0)f.path.push({x:f.a.x,y:f.a.y,sweep})
  return !f.all.some(s=>!s.out&&speed(s)>.01)
}

export function skipSweeps(f, shot) {
  return !!(f.frames < shot.brushTicks && !f.a.out && f.a.turn && speed(f.a) > 20)
}

export function assist(f,level){
  let points=f.path
  if(level===1&&f.firstFrame!=null)points=points.slice(0,Math.floor(f.firstFrame/3)+1)
  if(level===2)points=points.slice(0,Math.floor(points.length/2))
  if(level===3)points=points.slice(0,6)
  return {points,showRest:level===0}
}

export function predict(stones,shot){
  const f=launch(stones,'RED',shot)
  while (!step(f, skipSweeps(f, shot))) {}
  return f
}
