import assert from 'node:assert/strict'
import {game,learn,next,deliver,advance,remaining,protectedLeft,finish,score,manualSweep} from './game/src/match.js'
import {setupChallenge,evaluateChallenge} from './game/src/challenges.js'
import {tutorialStep} from './game/src/confirm.js'
import {scene,auto} from './game/src/scenes.js'
import {choose,solve} from './game/src/skip.js'
import {rock,launch,step,predict,range,guard,counts,ringPoints,assist} from './game/src/physics.js'
import {mulberry32,hog,radius,house,tee,presets,weight} from './game/src/config.js'
let passed=0

function test(name,fn){fn();console.log('PASS',name);passed++}
const red=(x,y)=>rock('RED',x,y),blue=(x,y)=>rock('BLUE',x,y)
const shot=(p,aim=0)=>({aim,p,turn:1})

function run(stones,n=5,s=shot(100)){
  const g=game(8)
  Object.assign(g,{team:'RED',stones,n:n-1})
  deliver(g,s)
  while(g.phase==='slide')advance(g)
  assert.equal(g.n,n)
  return g
}
test('mulberry32 repeatability and both hammers',()=>{
  const seq=()=>Array.from({length:10},mulberry32(77))
  assert.deepEqual(seq(),seq())
  assert.equal(new Set(Array.from({length:20},(_,i)=>game(i).hammer)).size,2)
})
test('default and preset calibration',()=>{
  const g=game(1)
  assert.equal(g.shot.p,presets[0])
  const [draw,cover,hit]=presets.map(p=>predict([],shot(p)).a)
  assert.ok(range(draw)<2*radius)
  assert.ok(guard(cover)&&Math.abs(cover.y-310)<3&&cover.crossed)
  assert.ok(hit.out&&hit.y<40)
  assert.deepEqual(presets.map(weight),['Draw','Guard','Takeout'])
})
test('curl mirrors and sweeping reduces break while adding distance',()=>{
  const f=launch([],'RED',shot(65))
  while(!step(f,true)){}
  const a=predict([],shot(65)).a,b=predict([],{...shot(65),turn:-1}).a
  assert.ok(b.x<640&&a.x>640&&f.a.x<a.x&&f.a.y<a.y)
})
test('fifth delivery restores guard and removes shooter',()=>{
  const before=[blue(645,310)]
  const g=run(before)
  assert.ok(g.flight.all[0].out&&g.flight.a.crossed)
  assert.deepEqual(g.stones,before)
  assert.equal(g.history[0].result,'Guard violation')
})
test('sixth delivery legal peel and spin cleared',()=>{
  const g=run([blue(645,310)],6)
  assert.deepEqual(g.stones.map(s=>s.team),['RED'])
  assert.equal(g.flight.a.turn,0)
})
test('follow-through peel loses both rocks before rollback',()=>{
  const before=[blue(844,175)]
  const g=run(before,5,shot(100,.426))
  assert.ok(g.flight.all.every(s=>s.out)&&g.flight.a.crossed)
  assert.deepEqual(g.stones,before)
})
test('chain reaction restores displaced friendly and missing enemy',()=>{
  const before=[red(641,330),blue(642,290),blue(711,204)]
  const g=run(before)
  assert.equal(g.flight.first,0)
  assert.ok(g.flight.all[1].out&&g.flight.all[0].y<320)
  assert.deepEqual(g.stones,before)
})
test('own guard can go and legal opposition movement sticks',()=>{
  assert.ok(run([red(645,310)],3).flight.all[0].out)
  const g=run([blue(645,310)],3,shot(65))
  assert.equal(g.stones.length,2)
  assert.ok(g.stones[0].y<300)
})
test('hog restores a rock actually bumped before clearance',()=>{
  const before=[red(640,354)]
  const g=run(before,3,shot(42))
  assert.ok(g.flight.all[0].y<300)
  assert.equal(g.history[0].result,'Hogged')
  assert.deepEqual(g.stones,before)
  assert.equal(protectedLeft(g),2)
})
test('path clearance survives a rebound onto the hog line', () => {
  const g = run([blue(641,340)], 6, shot(78))
  const {a, first} = g.flight
  assert.equal(first, 0)
  assert.ok(a.crossed && a.y + radius >= hog)
  assert.ok(g.stones.some(s => s.team === 'RED'))
  assert.notEqual(g.history[0].result, 'Hogged')
})
test('centre across but trailing edge short is hogged',()=>{
  const g=run([],1,shot(30))
  assert.ok(g.flight.a.y<hog&&g.flight.a.y+radius>=hog)
  assert.equal(g.stones.length,0)
})
test('biters count and cannot be guards, ties blank, closest run scores',()=>{
  const b=red(640,tee+house+radius)
  assert.ok(counts(b)&&!guard(b))
  assert.deepEqual(score([b]),{RED:1,BLUE:0})
  assert.deepEqual(score([b,blue(640,tee+house+radius+1)]),{RED:1,BLUE:0})
  assert.deepEqual(score([red(600,tee),blue(680,tee)]),{RED:0,BLUE:0})
  assert.deepEqual(score([red(640,tee),red(671,tee),blue(590,tee),b]),{RED:2,BLUE:0})
})
test('hammer transfer both directions and blank retention',()=>{
  const g=game(1)
  for(const [stones,hammer] of [[[red(640,160)],'BLUE'],[[],'BLUE'],[[blue(640,160)],'RED']]){
    g.stones=stones;finish(g);assert.equal(g.hammer,hammer);next(g)
  }
})
test('remaining dots every odd and even delivery, including outs',()=>{
  for(const seed of [1,7,9,12]){
    const g=game(seed),left={RED:8,BLUE:8}
    for(let i=0;i<16;i++){
      left[g.team]--;auto(g,shot(95))
      for(const t in left)assert.equal(remaining(g,t),left[t])
      assert.equal(protectedLeft(g),Math.max(0,4-i))
    }
  }
})
test('hard AI two-pass draw accurate within diameter',()=>{
  for(let seed=0;seed<20;seed++){
    const g=game(seed,2);g.team='BLUE';g.n=1
    const s=choose(g)
    assert.equal(s.kind,'Draw')
    assert.ok(s.p<=100&&s.p>0&&Math.abs(s.turn)===1)
    assert.ok(range(predict([],s).a)<2*radius)
  }
})
test('skip chooses guard, freeze and takeout and respects a blocker',()=>{
  const g=game(5,2);g.team='BLUE';g.n=4
  g.stones=[blue(640,160)];assert.equal(choose(g).kind,'Guard')
  g.stones=[red(640,150)];assert.equal(choose(g).kind,'Freeze')
  g.n=12;assert.equal(choose(g).kind,'Takeout')
  g.stones.push(red(640,309))
  assert.notEqual(choose(g).kind,'Takeout')
  assert.equal(predict(g.stones,shot(98)).first,1)
})
test('manual sweeping cannot change BLUE flight',()=>{
  const g=game(11);g.team='BLUE';deliver(g)
  assert.equal(manualSweep(g,true),false)
  advance(g,true);assert.equal(g.flight.sweeping,false)
})
test('BLUE selects a useful sweep and follows its predicted path', () => {
  const g = game(6)
  g.team = 'BLUE'
  g.n = 1
  const plan = choose(g)
  const guided = predict([],plan)
  const dry = predict([],{...plan,brushTicks:0})
  assert.ok(plan.brushTicks > 0 && range(guided.a) < range(dry.a))
  deliver(g,plan)
  let brushed = 0
  while (g.phase === 'slide') {
    advance(g)
    if (g.flight.sweeping) brushed++
  }
  assert.equal(brushed,plan.brushTicks)
  assert.equal(g.stones[0].y,guided.a.y)
  assert.equal(g.stones[0].x,guided.a.x)
})
function challenge(id,s){
  const g=game(42)
  setupChallenge(g,id)
  auto(g,s)
  assert.equal(g.phase,'over')
  assert.deepEqual(g.challengeResult,evaluateChallenge(g))
  return g.challengeResult.stars
}
for(const [id,s] of [[1,solve(640,160)],[2,solve(640,155,1,true)],[3,solve(607,160)]]){
  test('challenge '+id+' three-star solution',()=>assert.equal(challenge(id,s),3))
  test('challenge '+id+' miss',()=>assert.equal(challenge(id,solve(640,320)),0))
}
test('challenge partial credit and fresh match isolation',()=>{
  assert.equal(challenge(1,shot(65)),2)
  assert.equal(challenge(2,solve(624,155,1,true)),2)
  assert.equal(challenge(3,solve(620,160)),1)
  assert.equal(challenge(3,solve(560,160)),2)
  const g=game(42)
  assert.equal(g.challenge,undefined)
  assert.deepEqual(g.stones,[])
  auto(g,shot(65))
  assert.equal(g.phase,'aim')
  assert.equal(g.team,'BLUE')
})
test('challenge scene stages Takeout with the selected assist',()=>{
  const g=scene('challenge',42,3)
  assert.equal(g.challenge.name,'Takeout')
  assert.equal(g.level,3)
  assert.equal(g.phase,'aim')
  assert.deepEqual(g.stones,[blue(640,155)])
})
test('perfect guard and rolled-back guard violation',()=>{
  assert.equal(run([],1,shot(40)).banner.text,'Perfect Guard!')
  assert.equal(run([blue(645,310)],5).banner,null)
})
test('takeout removes BLUE and earns a banner',()=>{
  const g=run([blue(640,155)],1,solve(640,155,1,true))
  assert.deepEqual(g.stones.map(s=>s.team),['RED'])
  assert.equal(g.banner.text,'Takeout!')
  // RED's achievement survives BLUE's delivery until RED throws again.
  assert.equal(g.team,'BLUE')
  deliver(g,shot(10))
  assert.deepEqual(g.banner,{team:'RED',text:'Takeout!'})
  while(g.phase==='slide')advance(g)
  assert.equal(g.team,'RED')
  assert.ok(g.banner)
  deliver(g)
  assert.equal(g.banner,null)
})
test('sixteenth stone takeout reaches results with its banner',()=>{
  const g=run([blue(640,155)],16,solve(640,155,1,true))
  assert.equal(g.phase,'summary')
  assert.deepEqual(g.banner,{team:'RED',text:'Takeout!'})
})
test('button draw earns a banner',()=>{
  assert.equal(run([],1,solve(640,160)).banner.text,'Perfect Draw!')
})
test('steal takes precedence over a lead change',()=>{
  for(const hammer of ['BLUE','RED']){
    const g=game(1)
    g.hammer=hammer
    g.score.BLUE=1
    g.stones=[red(640,160),red(680,160)]
    finish(g)
    assert.equal(g.endEvent,hammer==='BLUE'?'Steal!':'Lead Changed!')
  }
})
test('aim assist limits preview by level and first contact',()=>{
  const f=predict([blue(645,310)],shot(65))
  assert.equal(f.first,0)
  assert.deepEqual(assist(f,0),{points:f.path,showRest:true})
  const club=assist(f,1)
  assert.ok(club.points.length<f.path.length)
  assert.equal(club.points.length,Math.floor(f.firstFrame/3)+1)
  assert.equal(assist(f,2).points.length,Math.floor(f.path.length/2))
  assert.equal(assist(f,3).points.length,6)
  for(const level of [1,2,3])assert.equal(assist(f,level).showRest,false)
})
test('ring scoring includes each boundary',()=>{
  assert.deepEqual([13,14,39,40,74,75,124,125].map(ringPoints),[100,80,80,50,50,20,20,0])
})
test('eight independent RED practice draws',()=>{
  const g=game(1,1,true)
  // Hold the target on the button for the original 8 × 80 baseline.
  for(let i=0;i<8;i++){
    g.target={x:640,y:tee}
    auto(g,shot(65))
  }
  assert.equal(g.phase,'over');assert.equal(g.score.RED,0)
  assert.equal(g.practiceShots.length,8)
  assert.equal(g.points,g.practiceShots.reduce((sum,s)=>sum+s.points,0))
  assert.equal(g.points,640)
})
test('seeded practice varies targets and starting controls',()=>{
  const g=game(32,1,true)
  const targets=new Set(),powers=new Set(),aims=new Set()
  for(let i=0;i<8;i++){
    assert.ok(range(g.target)<=80)
    assert.ok(Math.abs(g.shot.aim)<=.25&&g.shot.p>=55&&g.shot.p<=75)
    targets.add(JSON.stringify(g.target));powers.add(g.shot.p);aims.add(g.shot.aim)
    auto(g,g.shot)
  }
  assert.equal(targets.size,8)
  assert.ok(powers.size>1&&aims.size>1)
})
test('target distance scores the draw, with house boundary and minimum',()=>{
  for(const [x,points] of [[720,100],[640,20],[550,20],[775,0]]){
    const g=game(7,1,true)
    g.target={x:720,y:tee}
    auto(g,solve(x,tee))
    assert.equal(g.points,points)
    assert.equal(g.practiceShots[0].inHouse,x!==775)
    assert.ok(Math.abs(g.practiceShots[0].distanceFt-Math.hypot(g.flight.a.x-720,g.flight.a.y-tee)*6/house)<1e-8)
  }
})
test('six left presses and Space no longer lock the round total',()=>{
  const total=seed=>{
    const g=game(seed,1,true)
    for(let i=0;i<8;i++){
      for(let j=0;j<6;j++)g.shot.aim-=.009
      auto(g,g.shot)
    }
    return g.points
  }
  assert.notEqual(total(1),total(2))
})
test('free practice resets the sheet and never awards points',()=>{
  const g=game(1,1,'free')
  for(let i=0;i<10;i++){
    auto(g,shot(65))
    assert.equal(g.stones.length,1)
  }
  assert.equal(g.points,0);assert.equal(g.practiceShots.length,0)
  assert.equal(g.phase,'aim');assert.equal(g.target,undefined)
})
test('BLUE guard stays attributed across a turn and records its end',()=>{
  const g=game(1)
  g.team='BLUE';g.end=2
  auto(g,shot(40))
  assert.equal(g.team,'RED')
  assert.deepEqual(g.banner,{team:'BLUE',text:'Perfect Guard!'})
  assert.equal(g.history[0].end,2)
})
test('tutorial requires drag, Draw, throw and a live sweep in order',()=>{
  const g=game(5,1,'tutorial')
  learn(g,'draw');deliver(g);assert.equal(g.tutorial.step,1)
  learn(g,'drag');deliver(g);assert.equal(g.tutorial.step,2)
  learn(g,'draw');assert.equal(g.tutorial.step,3)
  deliver(g);advance(g);assert.equal(g.tutorial.step,4)
  advance(g,true);assert.equal(g.tutorial.step,5)
  while(g.phase==='slide')advance(g)
  assert.equal(g.phase,'over');assert.match(g.tutorial.feedback,/ft/)
})
test('tutorial retries a missed sweep',()=>{
  const g=game(5,1,'tutorial')
  learn(g,'drag');learn(g,'draw');auto(g,shot(65))
  assert.equal(g.phase,'aim');assert.equal(g.tutorial.step,3)
})
test('five-end autopilot completes all deliveries',()=>{
  const g=game(1,1,false,5)
  for(let end=1;end<=5;end++){
    for(let i=0;i<16;i++)auto(g)
    assert.deepEqual(g.used,{RED:8,BLUE:8})
    if(end<5){assert.equal(g.phase,'summary');next(g)}
  }
  assert.equal(g.lines.length,5);assert.equal(g.phase,'over')
})
test('one-end match ends after a decisive first end',()=>{
  const g=game(1,1,false,1)
  for(let i=0;i<16;i++)auto(g,shot(i===15?65:15))
  assert.equal(g.phase,'over')
  assert.equal(g.end,1)
})
test('full eight-end autopilot match with alternating deliveries',()=>{
  const g=game(1)
  for(let end=1;end<=8;end++){
    let last
    for(let i=0;i<16;i++){
      assert.notEqual(last,g.team);last=g.team;auto(g)
    }
    assert.deepEqual(g.used,{RED:8,BLUE:8})
    if(end<8){assert.equal(g.phase,'summary');next(g)}
  }
  assert.equal(g.phase,'over');assert.notEqual(g.score.RED,g.score.BLUE)
})
test('eight blanks force an extra end with a winner',()=>{
  const g=game(8)
  for(let i=0;i<8;i++){
    for(let j=0;j<16;j++)auto(g,shot(95))
    assert.equal(g.phase,'summary');next(g)
  }
  assert.equal(g.end,9)
  for(let j=0;j<16;j++)auto(g,shot(j===15?65:95))
  assert.equal(g.phase,'over');assert.notEqual(g.score.RED,g.score.BLUE)
})
test('staged end single scorer and totals, play swept and populated',()=>{
  for(const seed of [1,2,42]){
    for(const name of ['play','end']){
      const g=scene(name,seed)
      for(const l of g.lines)assert.equal(l.RED*l.BLUE,0)
      for(const t in g.score)assert.equal(g.lines.reduce((n,l)=>n+l[t],0),g.score[t])
      if(name==='play')assert.ok(g.team==='RED'&&g.flight.sweeping&&g.flight.first==null&&g.stones.length>=8)
      else assert.equal(g.phase,'over')
    }
  }
})
test('title opens tutorial directly',()=>{
  const g=scene('start')
  assert.equal(g.phase,'title')
  for(const id of ['u','tutorial'])assert.equal(tutorialStep(g,id),'tutorial')
})
test('paused match requests tutorial confirmation without changes',()=>{
  const g={...game(1),phase:'aim',paused:true}
  const before=structuredClone({...g,rng:null})
  for(const id of ['u','tutorial']){
    assert.equal(tutorialStep(g,id),'confirm')
    assert.deepEqual({...g,rng:null},before)
  }
})
test('tutorial confirmation handles choices and blocks other input',()=>{
  const g={...game(1),phase:'aim',paused:true,confirmTutorial:true}
  const before=structuredClone({...g,rng:null})
  for(const [id,result] of Object.entries({confirmYes:'tutorial',confirmNo:'dismiss',escape:'dismiss',u:'ignore',p:'ignore'})){
    assert.equal(tutorialStep(g,id),result)
    assert.deepEqual({...g,rng:null},before)
  }
})
test('tutorial shortcut is inactive while aiming or reading rules',()=>{
  const g={...game(1),phase:'aim',paused:false}
  assert.equal(tutorialStep(g,'u'),null)
  assert.equal(tutorialStep({...g,paused:true,rules:true},'u'),null)
})
console.log(passed,'passed')
