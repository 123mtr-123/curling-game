import {label,box,dot,line,panel,button,star,white,gold,mint,muted,colors,ink} from './paint.js'
import {range} from './physics.js'
import {remaining,protectedLeft} from './match.js'
import {house,weight,presets} from './config.js'
export const levels=['Easy','Club','Hard','Expert']

export function board(c,g,x,y,w){
  const start=Math.max(0,g.end-8)
  const visible=Math.min(8,Math.max(g.end,g.ends))
  const col=(w-45)/(visible+1)
  for(let row=0;row<3;row++){
    const team=['END','RED','BLUE'][row]
    const cy=y+row*29
    label(c,team,x,cy,13,colors[team]||muted)
    for(let j=0;j<=visible;j++){
      const i=start+j,mid=x+45+(j+.5)*col
      const current=i===g.end-1&&j<visible
      const value=j===visible?(row?g.score[team]:'Σ'):row?(g.lines[i]?.[team]??'·'):i+1
      box(c,mid-col/2+1,cy-13,col-2,26,current?'#f7cf6530':'#173e49',4)
      label(c,value,mid,cy+1,14,j===visible||current?gold:row?white:muted,'center')
    }
  }
}

function left(c,g){
  star(c,49,43,22)
  label(c,'NORTHSTAR',81,35,23,white,'left',900)
  label(c,'C U R L I N G    C L U B',82,57,11,mint)
  panel(c,22,86,318,256)
  if(g.challenge){
    const {id,name,goal,throws}=g.challenge
    label(c,'CHALLENGE  0'+id,42,116,14,mint)
    label(c,name,42,161,25,gold)
    const lines=goal.match(/.{1,24}(?: |$)/g)
    lines.forEach((s,i)=>label(c,s.trim(),42,204+i*24,16,white))
    box(c,37,277,288,47,ink)
    label(c,'THROWS LEFT',54,301,14,muted)
    label(c,throws-g.n,304,301,22,white,'right')
  }else scorePanel(c,g)
  panel(c,22,355,318,145)
  box(c,40,371,282,35,colors[g.team],18)
  const turnText = g.team === 'RED' ? 'RED   /   YOUR THROW' : 'BLUE   /   SKIP THROW'
  const phaseText = {title:'MATCH PREVIEW', challenges:'CHOOSE A CHALLENGE', summary:'END COMPLETE', over:g.tutorial?'TUTORIAL COMPLETE':'FINAL SCORE'}
  label(c,phaseText[g.phase] ?? turnText,181,389,15,ink,'center',900)
  const nearest=(g.phase==='slide'?g.flight.all:g.stones).filter(s=>!s.out).sort((a,b)=>range(a)-range(b))[0]
  label(c,'Closest to button',42,431,15,muted)
  label(c,nearest?nearest.team+'  '+(6*range(nearest)/house).toFixed(1)+' ft':'—',319,431,16,colors[nearest?.team]||white,'right')
  box(c,39,454,284,32,'#16474d',7)
  label(c,g.challenge?'One throw   /   Three stars':g.scored?'Aim for the gold ring':g.practice?'Independent draws':'FGZ   /   '+protectedLeft(g)+' protected throws left',181,471,14,mint,'center')
  panel(c,22,514,318,146)
  if(g.challenge||g.practice){
    label(c,g.challenge?'THREE-STAR TARGET':g.scored?'DRAW RESULTS   /   FT FROM TARGET':'PRACTICE',41,539,13,muted)
    if(g.challenge){
      const hint=['Stop on the button.','Clear BLUE and stop in the four-foot.','Curl cleanly into the four-foot.']
      label(c,hint[g.challenge.id-1],41,584,14,white)
      label(c,levels[g.level]+' aim assist',41,622,15,mint)
    }else if(!g.scored){
      label(c,'Each throw starts on clear ice.',41,585,15,white)
      label(c,'Pause to return to the menu.',41,620,15,mint)
    }else g.practiceShots.forEach(({points,distanceFt,inHouse},i)=>{
      const x=42+Math.floor(i/4)*145,y=565+i%4*25
      label(c,(i+1)+'    '+distanceFt.toFixed(1),x,y,14,white)
      label(c,inHouse?'IN':'OUT',x+78,y,12,mint,'center')
      label(c,'+'+points,x+132,y,14,gold,'right')
    })
  }else{
    label(c,'LINE SCORE',41,539,13,muted)
    board(c,g,40,566,284)
  }
  label(c,'M   '+(g.muted?'SOUND OFF':'SOUND ON')+'       P   PAUSE       H   RULES',181,689,13,muted,'center')
}

function scorePanel(c,g){
  if(g.tutorial){
    const {step,feedback}=g.tutorial
    const prompt=['Here, dragging only sets aim.','Select 1 • Draw','Press Space or tap Throw','Hold Space or ice to sweep']
    label(c,'Tutorial    '+Math.min(step,4)+' / 4',181,140,20,mint,'center')
    label(c,prompt[step-1]??'',181,202,18,gold,'center')
    if(step===1)label(c,'In a match, release to throw.',181,229,18,gold,'center')
    label(c,feedback,181,267,17,white,'center')
    return
  }
  if(g.practice&&!g.scored){
    label(c,'Free practice',181,170,28,gold,'center')
    label(c,'Unlimited throws',181,230,19,white,'center')
    return
  }
  label(c,g.practice?'Scored practice':g.end>g.ends?'EXTRA END':'END',42,116,14,muted)
  label(c,g.practice?g.n+' / 8':g.end+' / '+g.ends,317,116,21,white,'right')
  if(g.practice){
    const last=g.practiceShots.at(-1)
    label(c,g.points+' / 800',181,160,36,gold,'center')
    label(c,'LAST DRAW   /   FROM TARGET',181,196,13,muted,'center')
    label(c,last?last.distanceFt.toFixed(1)+' ft   '+(last.inHouse?'In house':'Out of house')+'   +'+last.points+' pts':'—',181,220,17,white,'center')
    label(c,'Score by distance to the gold target ring.',181,253,14,white,'center')
    label(c,'The stone must finish in the house.',181,273,14,white,'center')
    label(c,'≤0.7 ft  100    /    ≤2.1 ft  80',181,300,14,mint,'center')
    label(c,'≤4.0 ft  50    /    Rest of house  20',181,320,14,mint,'center')
  }else matchScore(c,g)
}

function matchScore(c,g){
  for(const [i,t] of ['RED','BLUE'].entries()){
    const y=172+i*76
    line(c,42,y-31,319,y-31,'#32525c')
    label(c,t,42,y-7,21,colors[t])
    label(c,i?'SKIP  /  '+levels[g.level].toUpperCase():'YOU',42,y+14,11,muted)
    for(let j=0;j<8;j++)dot(c,134+j*15,y+3,5.5,j<remaining(g,t)?colors[t]:'#34525c')
    label(c,g.score[t],319,y+2,46,white,'right',900)
  }
  box(c,37,288,288,40,'#072832',8)
  c.save();c.translate(63,308);c.rotate(.65)
  box(c,-2,-6,4,19,gold,1);box(c,-10,-10,20,8,gold,2);c.restore()
  label(c,'HAMMER',85,309,14,gold)
  label(c,g.hammer,308,309,16,white,'right')
}

function right(c,g){
  const x=960,end=1238,s=g.shot
  const n = Math.max(1, g.n + (g.phase === 'aim' ? 1 : 0))
  label(c,'SHOT  '+String(n).padStart(2,'0')+(g.practice&&!g.scored?'':' / '+(g.challenge?1:g.practice?8:16)),x,44,24)
  label(c,g.team,end,44,19,colors[g.team],'right')
  panel(c,940,86,318,251)
  label(c,'SHOT WEIGHT',x,116,13,muted)
  label(c,weight(s.p).toUpperCase()+'   '+Math.round(s.p)+'%',end,116,17,gold,'right')
  box(c,x,140,278,10,'#385562')
  box(c,x,140,2.78*s.p,10,gold)
  for(const p of presets)line(c,x+p*2.78,137,x+p*2.78,154,white,2)
  ;['Draw','Guard','Takeout'].forEach((kind,i)=>button(c,g,'preset'+i,(i+1)+'  '+kind,x+i*95,171,88,39,Math.abs(s.p-presets[i])<.5))
  label(c,'TURN',x,239,13,muted)
  button(c,g,'out','Q   ↶   OUT',x,260,134,51,s.turn<0)
  button(c,g,'in','E   ↷   IN',1104,260,134,51,s.turn>0)
  panel(c,940,350,318,144)
  if(!g.tutorial){
    label(c,'Drag on ice to aim & set weight',x,376,16)
    label(c,'Release to throw   /   WASD + Space',x,404,14,muted)
  }else label(c,'Tutorial   /   '+Math.min(g.tutorial.step,4)+' of 4',1099,390,19,mint,'center')
  const prompt = g.tutorial && g.phase!=='over'
    ? ['AIM','1   /   DRAW','SPACE   /   THROW','SWEEP','SWEEPING!'][g.tutorial.step-1]
    : instruction(g)
  box(c,x,430,278,46,g.team==='RED'?gold:colors.BLUE)
  label(c,prompt,1099,454,16,ink,'center',800)
  if(g.phase==='aim'&&g.team==='RED'&&(!g.tutorial||g.tutorial.step===3))g.buttons.push({id:'throw',x,y:430,w:278,h:46})
  panel(c,940,507,318,153)
  label(c,'SHOT HISTORY',x,532,13,muted)
  if(!g.history.length)label(c,'Waiting for the first delivery',x,575,15,muted)
  g.history.slice(0,4).forEach(({team,n,result,end:shotEnd},i)=>{
    const y=560+i*26
    dot(c,x+5,y,5,colors[team])
    label(c,'E'+shotEnd+'   '+team+'   '+n,x+20,y,14,colors[team])
    label(c,result,end,y,15,white,'right')
  })
  if(g.touch&&['aim','slide'].includes(g.phase)){
    button(c,g,'p','Pause',940,667,152,46)
    button(c,g,'f','Speed  '+(g.speed??1)+'×',1100,667,158,46)
  }else label(c,'R   REPLAY      •      F   SPEED '+(g.speed??1)+'x',1099,689,13,muted,'center')
}

function instruction(g) {
  if (g.phase === 'challenges') return '1 – 3   /   SELECT LEVEL'
  if (g.phase === 'title') return 'ENTER   /   PLAY MATCH'
  if (g.phase === 'over') return 'ENTER   /   MAIN MENU'
  if (g.phase === 'summary') return 'ENTER   /   NEXT END'
  if (g.team === 'BLUE') return g.plan ? 'BLUE skip: ' + g.plan : 'BLUE thinking…'
  if (g.phase === 'aim') return 'SPACE   /   THROW'
  return g.flight.sweeping ? 'SWEEPING!' : 'Hold Space to Sweep'
}

export function hud(c,g) {
  left(c,g)
  right(c,g)
}
