import {X,tee,hack,power,clamp,radius,skipError} from './config.js'
import {predict,range,counts} from './physics.js'

// Solve the free trajectory first. For a hit measure the cross-track
// error at the target depth, not at the eventual stopping point.

export function solve(x,y,turn=1,hit=false){
  const shot={aim:Math.atan2(x-X,hack-y),p:hit?98:power(Math.hypot(x-X,hack-y)),turn}
  for(let pass=0;pass<2;pass++){
    const f=predict([],shot)
    const point=hit?f.path.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a):f.a
    shot.aim+=(x-point.x)/(hack-y)
    if(!hit)shot.p+=(point.y-y)/6
  }
  return shot
}

export function choose(g){
  const ranked=g.stones.filter(counts).sort((a,b)=>range(a)-range(b))
  const foe=ranked.find(s=>s.team==='RED')
  const leading=ranked[0]?.team==='BLUE'
  const options=[]
  if(leading&&g.n<15&&g.n>=2)options.push(['Guard',ranked[0].x,318])
  if(foe&&!leading){
    const freeze=['Freeze',foe.x,foe.y+2*radius+1]
    const hit=['Takeout',foe.x,foe.y]
    options.push(...(g.n<8&&foe.y<=tee+12?[freeze,hit]:[hit,freeze]))
  }
  if(!ranked.length&&g.n===0&&g.hammer==='RED')options.push(['Guard',X,318])
  for(const dx of [0,-35,35,-70,70,-98,98])options.push(['Draw',X+dx,tee])
  const error=skipError[g.level]
  const dx=(g.rng()-.5)*2*error,dy=(g.rng()-.5)*2*error
  for(const [kind,x,y] of options){
    for(const turn of [x<X?-1:1,x<X?1:-1]){
      const hit=kind==='Takeout'
      const shot=solve(x+dx,y+dy,turn,hit)
      shot.p=clamp(shot.p,28,100)
      const trial=predict(g.stones,shot)
      if(hit){
        if(g.stones[trial.first]!==foe)continue
      }else{
        if(trial.first!=null&&!(kind==='Freeze'&&g.stones[trial.first]===foe))continue
        if(trial.a.out||!trial.a.crossed)continue
        // Check that a short burst helps without introducing a blocker.
        if (trial.first == null && trial.a.y > y + 2) {
          const brushTicks = Math.round((trial.a.y - y) * 1.7)
          const swept = predict(g.stones, {...shot, brushTicks})
          const miss = stone => Math.hypot(stone.x - x, stone.y - y)
          if (swept.first == null && miss(swept.a) < miss(trial.a)) {
            shot.brushTicks = brushTicks
          }
        }
      }
      return {...shot,kind,x,y}
    }
  }
  return {...solve(X,tee),kind:'Draw',x:X,y:tee}
}
