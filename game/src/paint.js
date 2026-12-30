export const ink='#072731',white='#f6faf3',muted='#a2c7ca',gold='#ffce61',mint='#69e1ce'
export const colors={RED:'#ff6964',BLUE:'#64acff'}

export function box(c,x,y,w,h,fill,r=10,stroke){
  c.beginPath();c.roundRect(x,y,w,h,r)
  c.fillStyle=fill;c.fill()
  if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}
}

export function dot(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
}

export function line(c,x,y,a,b,color,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}

export function label(c,text,x,y,size=14,color=white,align='left',weight=700){
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+size+'px Arial, sans-serif'
  c.fillText(text,x,y)
}

export function star(c,x,y,r){
  c.save();c.translate(x,y)
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(0,-r);c.lineTo(r*.2,0);c.lineTo(-r*.2,0);c.fillStyle=gold;c.fill()
    c.rotate(Math.PI/2)
  }
  c.restore()
}

export function button(c,g,id,text,x,y,w,h,active=false){
  g.buttons.push({id,x,y,w,h})
  const hover=g.hover===id
  box(c,x,y,w,h,active?gold:hover?'#306372':'#193f4c',8,active?gold:'#42636b')
  label(c,text,x+w/2,y+h/2+1,h>45?19:14,active?ink:white,'center',800)
}

export function panel(c,x,y,w,h){
  box(c,x,y,w,h,'#0c303ceF',17,'#335761')
}
