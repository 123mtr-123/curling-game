import {X} from './config.js'
import {rock,range,ringPoints,counts} from './physics.js'

export const LEVELS=[
  {
    id:1,name:'Button Draw',goal:'Draw to the button.',
    setup:()=>[],
    evaluate({distance}){
      const points=ringPoints(distance)
      return points===100?3:points===80?2:points?1:0
    },
    verdicts:['Find the house','In the house','Inside the four-foot','Right on the button!']
  },
  {
    id:2,name:'Takeout',goal:'Clear BLUE and stay in the house.',
    setup:()=>[rock('BLUE',X,155)],
    evaluate({distance,g}){
      const target=g.challenge.before[0]
      if(g.stones.some(s=>s.team===target.team&&counts(s)))return 0
      return distance<=39?3:ringPoints(distance)?2:1
    },
    verdicts:['BLUE still counts','BLUE cleared, shooter missed','Hit and stay!','Hit and roll to centre!']
  },
  {
    id:3,name:'Around the Guard',goal:'Reach the house without touching the guard.',
    setup:()=>[rock('RED',X,310)],
    evaluate({distance,g}){
      if(!ringPoints(distance))return 0
      if(g.flight.first!=null)return 1
      return distance<=39?3:2
    },
    verdicts:['Find a lane into the house','In, but clipped the guard','Clean draw!','Clean and close!']
  }
]

export function setupChallenge(g,id){
  const {name,goal,setup}=LEVELS.find(level=>level.id===id)
  g.stones=setup()
  g.challenge={id,name,goal,throws:1,before:g.stones.map(s=>({...s}))}
  g.challengeResult=null
  g.practice=false
  g.team='RED'
  g.phase='aim'
  g.n=0
  g.used={RED:0,BLUE:0}
}

export function evaluateChallenge(g){
  const level=LEVELS.find(level=>level.id===g.challenge.id)
  const a=g.flight.a
  const distance=a.out||!a.crossed?Infinity:range(a)
  const stars=level.evaluate({g,distance})
  return {stars,text:level.verdicts[stars]}
}
