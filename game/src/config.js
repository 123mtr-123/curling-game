export const X=640, tee=160, hack=640, hog=380, back=50, house=110, radius=14, half=270
export const dt=1/120, friction=135, restitution=.93, bend=.57, protectedCount=5
export const sweptDrag = 0.8
export const sweptCurl = 0.32
export const skipError = [26, 13, 3, 1]
export const thinkTicks = Math.round(1.35 / dt)

// Integrate constant deceleration with midpoint speed. v² = 2 a d.
// Power  distance (px)  unswept weight on the centre line
//  30       270         short (trailing edge catches the hog)
//  40       330         guard at y≈310
//  65       480         button draw at y≈160
//  95       660         takeout, 180 beyond tee if unobstructed
export const distance=p=>90+6*p
export const power=d=>(d-90)/6
export const presets=[65,40,95]
export function weight(p) {
  if (p < 31) return 'Short'
  if (p < 45) return 'Guard'
  return p < 86 ? 'Draw' : 'Takeout'
}
export const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))

export function mulberry32(seed){
  return ()=>{
    let z=seed=(seed+0x6D2B79F5)|0
    z=Math.imul(z^(z>>>15),z|1)
    z^=z+Math.imul(z^(z>>>7),z|61)
    return ((z^(z>>>14))>>>0)/4294967296
  }
}
