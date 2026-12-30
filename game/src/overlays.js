import {label,box,panel,button,white,gold,mint,muted,ink,star,colors} from './paint.js'
import {board,hud,levels} from './hud.js'
import {LEVELS} from './challenges.js'
import {sheet} from './sheet.js'

function card(c,y,h){
  c.shadowBlur=32;c.shadowColor='#00171d80';panel(c,380,y,520,h);c.shadowBlur=0
}

function title(c,g){
  card(c,307,393)
  star(c,449,352,28)
  label(c,'NORTHSTAR',669,354,52,white,'center',900)
  label(c,'C U R L I N G    C L U B',640,393,18,mint,'center')
  label(c,'CHOOSE YOUR OPPONENT',640,425,13,muted,'center')
  levels.forEach((t,i)=>button(c,g,'level'+i,t,417+113*i,442,107,39,i===g.level))
  ;[1,3,5,8].forEach((n,i)=>button(c,g,'ends'+n,n+(n===1?' end':' ends'),417+113*i,493,107,39,n===g.ends))
  button(c,g,'match','Play match',417,548,122,50,true)
  button(c,g,'practice','T  Scored practice',546,548,184,50)
  button(c,g,'challenges','Challenges',737,548,126,50)
  button(c,g,'free','V  Free practice',417,607,218,41)
  button(c,g,'tutorial','U  Tutorial',645,607,218,41,true)
  label(c,'Enter Match  •  U Tutorial  •  C Challenges  •  L Length  •  H Rules',640,663,13,white,'center')
  label(c,'Best score   '+g.best+'      /      Practice best   '+g.record+' / 800',640,684,14,muted,'center')
}

function stars(c,x,y,r,count){
  c.save()
  for(let i=0;i<3;i++){
    c.globalAlpha=i<count?1:.23
    star(c,x+(i-1)*r*2.5,y,r)
  }
  c.restore()
}

function challenges(c,g){
  card(c,217,475)
  label(c,'Challenges',640,262,34,gold,'center')
  label(c,'One throw each   /   '+levels[g.level]+' aim assist',640,301,16,mint,'center')
  LEVELS.forEach(({id,name,goal})=>{
    const y=329+(id-1)*88
    const key=String(id)
    g.buttons.push({id:key,x:405,y,w:470,h:78})
    box(c,405,y,470,78,g.hover===key?'#306372':'#193f4c')
    label(c,id+'   '+name,423,y+24,19,white)
    label(c,goal,423,y+53,15,muted)
    stars(c,811,y+25,12,g.challengeStars[id])
  })
  button(c,g,'back','Back   /   Esc',514,611,252,53)
}

function challengeResult(c,g){
  const {text,stars:earned}=g.challengeResult
  card(c,310,383)
  label(c,g.challenge.name,640,357,31,white,'center')
  stars(c,640,435,34,earned)
  label(c,earned+' / 3 stars',640,496,16,mint,'center')
  label(c,text,640,548,24,gold,'center')
  button(c,g,'retry','Retry',405,609,132,52,true)
  button(c,g,'challenges','Challenges',547,609,165,52)
  button(c,g,'menu','Main menu',722,609,153,52)
}

function result(c,g){
  if(g.challenge)return challengeResult(c,g)
  if(g.tutorial){
    card(c,330,215)
    label(c,'Tutorial complete',640,377,32,gold,'center')
    label(c,g.tutorial.feedback,640,424,19,white,'center')
    button(c,g,'menu','Done',518,464,244,52,true)
    return
  }
  const over=g.phase==='over'
  const l=g.lines.at(-1)
  const winner=g.score.RED>g.score.BLUE?'RED':'BLUE'
  const scorer=l?.RED?'RED +'+l.RED:l?.BLUE?'BLUE +'+l.BLUE:'Blank end'
  card(c,310,383)
  label(c,g.practice?'PRACTICE COMPLETE':over?'MATCH COMPLETE':'END '+g.end+' COMPLETE',640,337,16,mint,'center')
  label(c,g.practice?g.points+' / 800':over?winner+' WINS':scorer,640,383,44,gold,'center',900)
  label(c,g.practice?'Personal best   '+g.record+' / 800':'RED   '+g.score.RED+'     —     '+g.score.BLUE+'   BLUE',640,451,23,white,'center')
  if(g.endEvent)label(c,g.endEvent,640,420,16,gold,'center')
  if(g.practice){
    const verdict=g.points>=700?'Club champion!':g.points>=500?'Solid draw weight':g.points>=300?'Keep practicing':'Aim for the gold target'
    const last=g.practiceShots.at(-1)
    label(c,verdict,640,506,26,gold,'center')
    label(c,'Last target   '+last.distanceFt.toFixed(1)+' ft    '+(last.inHouse?'In house':'Out of house')+'    +'+last.points+' pts',640,548,18,white,'center')
  }else board(c,g,426,485,428)
  if(g.banner)label(c,g.banner.team+' '+g.banner.text,640,572,17,colors[g.banner.team],'center')
  label(c,over?'R   Replay last shot':'Next hammer   /   '+g.hammer,640,g.banner?597:589,16,mint,'center')
  button(c,g,over?'menu':'next',over?'Main menu   ↵':'Next end   ↵',492,617,296,53,true)
}

export function draw(c,g){
  g.buttons=[]
  box(c,0,0,1280,720,ink,0)
  for(let i=-720;i<1280;i+=22){
    c.strokeStyle='#10343e';c.beginPath();c.moveTo(i,0);c.lineTo(i+720,720);c.stroke()
  }
  sheet(c,g)
  hud(c,g)
  if(g.ghost!=null)return
  if(g.banner&&['aim','slide'].includes(g.phase)&&!g.rules&&!g.paused){
    box(c,378,614,216,40,ink)
    label(c,g.banner.team+' '+g.banner.text,486,634,18,colors[g.banner.team],'center')
  }
  if(g.rules||g.paused){
    g.buttons=[]
    box(c,0,0,1280,720,'#001a23a6',0)
    if(g.confirmTutorial&&!g.rules){
      card(c,265,190)
      label(c,'Leave current match and start tutorial?',640,322,21,gold,'center')
      button(c,g,'confirmYes','Yes',425,365,210,52)
      button(c,g,'confirmNo','No',645,365,210,52,true)
      return
    }
    card(c,124,472)
    label(c,g.rules?'Club rules':'Paused',640,179,36,gold,'center')
    const lines=g.rules?[
      'Play RED against BLUE for '+g.ends+(g.ends===1?' end':' ends')+' of 16 throws.',
      'Closest to centre scores one per rock inside the house',
      'closer than the rival’s best. Touching the ring counts.',
      'Loser throws last next end. Blanks keep the hammer.',
      'Tied after the last end? Play extra ends.',
      'Clear the hog line completely. On throws 1–5, removing',
      'an opposing guard costs your shot and resets all rocks.',
      'Guards are outside the house between hog and tee.',
      'Hold Space to sweep for more distance and less curl.'
    ]:['The clock and stones are stopped.']
    lines.forEach((s,i)=>label(c,s,640,233+i*29,16,white,'center',500))
    if(!g.rules)button(c,g,'tutorial','U  Tutorial',425,447,430,52)
    button(c,g,'resume',g.rules?'Close rules':'Resume',425,516,210,52,true)
    button(c,g,'menu','Main menu',645,516,210,52)
  }else if(g.phase==='title'){g.buttons=[];title(c,g)}
  else if(g.phase==='challenges'){g.buttons=[];challenges(c,g)}
  else if(['summary','over'].includes(g.phase)){g.buttons=[];result(c,g)}
}
