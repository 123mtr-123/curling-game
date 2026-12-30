export function tutorialStep(g,id){
  if(g.confirmTutorial){
    if(id==='confirmYes')return 'tutorial'
    if(id==='confirmNo'||id==='escape')return 'dismiss'
    return 'ignore'
  }
  if((id==='u'||id==='tutorial')&&!g.rules){
    if(g.phase==='title')return 'tutorial'
    if(g.paused)return 'confirm'
  }
  return null
}
