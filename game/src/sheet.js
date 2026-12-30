import {X,tee,house,hack,hog,back,half,mulberry32} from './config.js'
import {predict,assist} from './physics.js'
import {box,dot,line,label,ink,white,gold,colors} from './paint.js'
const left=X-half,right=X+half

function ice(c){
  const wash=c.createLinearGradient(left,0,right,0)
  wash.addColorStop(0,'#bbdbe3');wash.addColorStop(.15,'#e3f1f3')
  wash.addColorStop(.52,'#f4faf7');wash.addColorStop(.9,'#dceff2');wash.addColorStop(1,'#aeced9')
  box(c,left-9,0,558,720,'#345260',0)
  box(c,left-4,0,548,720,'#8eaeba',0)
  box(c,left,0,540,720,wash,0)
  box(c,left,tee,540,hog-tee,'#41bfb617',0)
  for(const [r,tint] of [[house,'#2566af'],[74,'#fcfcf4'],[39,'#e94e4e'],[13,'#fffffa']]){
    dot(c,X,tee,r,tint)
    c.strokeStyle='#103d5d40';c.lineWidth=1.5;c.stroke()
  }
  const rand=mulberry32(42)
  for(let i=0;i<3100;i++){
    c.fillStyle=i%2?'#ffffff80':'#11385316'
    c.fillRect(left+rand()*540,rand()*720,rand()*2,1.4)
  }
  for(let i=0;i<90;i++){
    const x=left+rand()*540,y=rand()*720
    line(c,x,y,x+rand()*5-2,y-80*rand(),'#ffffff42')
  }
  line(c,X,0,X,720,'#133f5866',1.5)
  line(c,left,tee,right,tee,'#163a537a',1.5)
  line(c,left,back,right,back,'#31536c99',2)
  line(c,left,hog,right,hog,'#c73e47',6)
  for(const side of [-1,1]){
    const x=X+side*(half-15),align=side<0?'left':'right'
    label(c,'BACK LINE',x,35,12,'#476578',align)
    label(c,'HOG LINE',x,hog+18,12,'#aa2e39',align)
    label(c,side<0?'FREE GUARD ZONE':'F G Z',x,hog-19,12,'#317b80',align)
    box(c,X+side*27-11,hack+20,22,34,'#213d4e',5)
    for(let i=0;i<4;i++)line(c,X+side*27-8,666+i*7,X+side*27+8,666+i*7,'#78909c',2)
  }
}

export function stone(c,s){
  const {x,y,team,angle}=s
  c.save();c.translate(x,y)
  c.shadowColor='#0a233387';c.shadowBlur=6;c.shadowOffsetY=5
  dot(c,0,2,15,'#1f3542')
  c.shadowBlur=c.shadowOffsetY=0
  const granite=c.createRadialGradient(-6,-7,0,0,0,15)
  granite.addColorStop(0,'#fff');granite.addColorStop(.74,'#acbbc2');granite.addColorStop(1,'#4b5c67')
  dot(c,0,0,14.5,granite)
  c.rotate(angle)
  for(let i=0;i<38;i++){
    dot(c,Math.cos(i*2.4)*(10+i%4),Math.sin(i*2.4)*(10+i%4),.7,i%2?'#fff9':'#20354899')
  }
  const rim=team==='RED'?'#aa172a':'#123d96'
  dot(c,0,0,11,rim)
  dot(c,0,-1,9.7,team==='RED'?'#fa3943':'#197dff')
  box(c,-8,-2,16,6,rim,3)
  box(c,-8,-4,16,5,colors[team],3)
  line(c,-6,-3,5,-3,'#fffb',1.6)
  c.restore()
}

function brushes(c,f){
  const {x,y}=f.a
  for(const side of [-1,1]){
    const dx=Math.sin(f.frames*.27)*12
    const bx=x+dx+side*7,by=y-30+side*6
    line(c,x+side*75,y+8,bx,by,ink,6)
    line(c,x+side*75,y+6,bx,by-2,'#edaf36',3)
    box(c,bx-15,by-5,30,11,ink,3)
    box(c,bx-13,by-4,26,6,gold,2)
  }
  const top=y<107?y+33:y-92
  box(c,x-54,top,108,36,ink,18)
  label(c,'SWEEP!',x,top+19,21,gold,'center',900)
}

export function sheet(c,g){
  ice(c)
  const moving=g.phase==='slide',f=g.flight
  const stones=g.practice&&g.phase==='aim'?[]:g.stones
  if(g.phase==='aim'&&g.ghost==null){
    const v=predict(stones,g.shot)
    const {points,showRest}=assist(v,g.level)
    for(let i=0;i<points.length;i+=2){
      const p=points[i]
      dot(c,p.x,p.y,2.8,g.team==='RED'?'#b02d45':'#1a519a')
    }
    if(showRest){
      dot(c,v.a.x,v.a.y,15,'#ffffff66')
      c.strokeStyle=ink;c.lineWidth=2;c.stroke()
    }
    stone(c,{x:X,y:hack,team:g.team,angle:0})
  }
  const target=g.ghost==null?g.target:g.replay.target
  if(target){
    const {x,y}=target
    dot(c,x,y,13,'#ffce6155')
    c.strokeStyle=ink;c.lineWidth=6;c.stroke()
    c.strokeStyle=gold;c.lineWidth=3;c.stroke()
    dot(c,x,y,4,ink)
    dot(c,x,y,2,gold)
  }
  if(moving){
    const path=f.path.slice(-45)
    path.forEach((p,i)=>{
      c.globalAlpha=(i+1)/path.length*.78
      if(p.sweep){
        line(c,p.x-17,p.y+5,p.x+17,p.y-5,'#f4a111',7)
        line(c,p.x-12,p.y+4,p.x+13,p.y-4,'#ffe35b',4)
      }else dot(c,p.x,p.y,6,colors[g.team])
    })
    c.globalAlpha=1
    if(f.sweeping)brushes(c,f)
  }
  for(const s of moving?f.all:stones)if(!s.out)stone(c,s)
  if(g.ghost!=null){
    const p=g.replay.path[Math.floor(g.ghost)]
    if(p){c.globalAlpha=.6;stone(c,{...p,angle:0,team:g.replay.team});c.globalAlpha=1}
    box(c,531,666,218,34,ink)
    label(c,'↺   INSTANT REPLAY',640,684,15,gold,'center')
  }
}
