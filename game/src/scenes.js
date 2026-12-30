import {game,deliver,advance,next,other} from './match.js'
import {setupChallenge} from './challenges.js'
import {rock} from './physics.js'
import {solve,choose} from './skip.js'

// Only the demonstration and logic tests automate both sides. Present
// RED's position in BLUE's colours to give the two sides equal skill.
function demonstrationShot(g) {
  if (g.team === 'BLUE') return choose(g)
  const stones = g.stones.map(s => ({...s, team:other(s.team)}))
  return choose({...g, stones, team:'BLUE', hammer:other(g.hammer)})
}

export function auto(g,shot){
  deliver(g, shot ?? demonstrationShot(g))
  while(g.phase==='slide')advance(g)
}

export function scene(name,seed=1,level=1){
  if(name==='scored') return game(seed,level,'scored')
  if(name==='free') return game(seed,level,'free')
  if(name==='tutorial') return game(seed,level,'tutorial')
  const g=game(seed,level)
  if(name==='challenge'){
    setupChallenge(g,2)
    return g
  }
  if(name!=='end'&&name!=='play'){
    g.phase='title'
    g.ends=3
    g.stones=[[596,119],[673,177],[642,151],[714,115],[559,189],[625,295]].map(([x,y],i)=>rock(i%2?'BLUE':'RED',x,y))
    return g
  }
  while(name==='end'||g.end<3){
    auto(g)
    if(g.phase==='over')return g
    if(g.phase==='summary')next(g)
  }
  // Real alternating placements, outside lanes first to keep draws open.
  for(const [x,y] of [[557,137],[723,136],[598,105],[678,108],[643,145],[587,185],[695,191],[607,297]]){
    auto(g,solve(x,y,x<640?1:-1))
  }
  if(g.team==='BLUE')auto(g,solve(749,307,-1))
  deliver(g,solve(700,235,1))
  while(g.flight.a.y>423)advance(g,true)
  return g
}
