const samples={}, voices=new Set()
let master,levelPct=40
try{
 const saved=Number(localStorage.getItem('forest.sfx'))
 if(saved>=10&&saved<=100&&saved%10===0)levelPct=saved
 muted=localStorage.getItem('forest.mute')==='1'
}catch{}
function outputGain(){return muted?0:levelPct*.0064}
function applyVolume(){
 if(muted&&speaking)speaking.stop()
 if(master){
  const now=audio.currentTime
  master.gain.cancelScheduledValues(now)
  if(!voices.size){master.gain.cancelScheduledValues(0);master.gain.value=outputGain()}
  else{
   master.gain.setValueAtTime(master.gain.value,now)
   master.gain.linearRampToValueAtTime(outputGain(),now+.018)
  }
 }
 try{
  localStorage.setItem('forest.sfx',levelPct)
  localStorage.setItem('forest.mute',muted?'1':'0')
 }catch{}
}
function adjustVolume(delta){
 const next=Math.max(0,Math.min(100,(muted?0:levelPct)+delta))
 muted=next===0
 if(next)levelPct=next
 applyVolume()
}
function volumePanel(cx,cy){
 for(const dir of [-1,1]){
  const x=cx+dir*80
  box(x-22,cy-22,44,44,'#253741')
  txt(dir<0?'−':'+',x,cy,24,gold,'center')
  btn(x-22,cy-22,44,44,()=>adjustVolume(dir*10))
 }
 txt(muted?'静音':'音效 '+levelPct+'%',cx,cy,17,'#94ffe3','center')
 btn(cx-55,cy-22,110,44,toggleSound)
}
function unlockAudio(){
 if(!audio){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  try{audio=new Context()}catch{return}
  master=audio.createGain()
  master.gain.value=outputGain()
  master.connect(audio.destination)
  restoreLines()
  for(const [name,data] of Object.entries(@samples)){
   const pcm=atob(data),buf=audio.createBuffer(1,pcm.length/2,32000),out=buf.getChannelData(0)
   for(let i=0;i<out.length;i++){
    const value=pcm.charCodeAt(i*2)+256*pcm.charCodeAt(i*2+1)
    out[i]=(value>=32768?value-65536:value)/32768
   }
   samples[name]=buf
  }
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function silence(){
 for(const s of voices)s.stop()
 voices.clear()
 speaking=null
}
function toggleSound(){
 muted=!muted
 applyVolume()
}
function sound(name,volume=.6,rate=1,delay=0){
 if(!audio||muted||!samples[name]||document.hidden)return
 const s=audio.createBufferSource(),gain=audio.createGain()
 s.buffer=samples[name]
 s.playbackRate.value=rate
 gain.gain.value=volume/Math.sqrt(1+.36*voices.size)
 s.connect(gain).connect(master)
 voices.add(s)
 s.onended=()=>voices.delete(s)
 s.start(audio.currentTime+delay)
}
function contact(row,beat){
 if(sheep){sound(row===2?"lift":"wind",.18,1.35);return}
 switch(row){
  case 0:sound('jab',.34,.93+Math.random()*.14);break
  case 1:sound('combo',[.28,.36,.56][beat],[1.06,.97,.85][beat]);break
  case 2:sound('lift',.49);break
  case 3:sound('slam',.62);break
  case 4:sound('fist',beat?.44:.31,beat?.91:1.04);break
 }
}

// One response per attack, including area kills. Leave space for the final punch.
let lastPop=-Infinity,streak=0
function defeatCue(count,m){
 if(!count||time-lastPop<.32)return
 streak=time-lastPop<1.05?(streak+1)%4:0
 lastPop=time
 const beats=motions[m.row].beats
 const delay=.059+(beats[beats.length-1]-beats[0])*m.duration/16
 const note=count>1?12:[0,2,4,7][streak]
 sound('pop',count>1?.17:.115,2**(note/12),delay)
}

const importedLines = {}, lineStatus = {}
let speaking, speechGain, nextLine=0, voiceEnabled=false, voicePct=70
try{
 const n=Number(localStorage.getItem('forest.voicePct'))
 if(n>=10&&n<=100)voicePct=n
}catch{}
function voiceVolume(delta){
 voicePct=Math.min(100,Math.max(10,voicePct+delta))
 if(speechGain)speechGain.gain.setTargetAtTime(.0074*voicePct,audio.currentTime,.02)
 try{localStorage.setItem('forest.voicePct',voicePct)}catch{}
}
function prepareClip(b){
 if(b.duration>10||b.duration<.1)throw Error()
 let peak=0
 for(let j=0;j<b.numberOfChannels;j++)
  for(const v of b.getChannelData(j))peak=Math.max(peak,Math.abs(v))
 if(!peak)throw Error()
 for(let j=0;j<b.numberOfChannels;j++){
  const ch=b.getChannelData(j)
  for(let k=0;k<ch.length;k++)ch[k]*=.8/peak*Math.min(1,k/180,(ch.length-k)/420)
 }
 return b
}
const lineKey=i=>'forest.chongyue.clip.'+i
function restoreLines(){
 for(let i=0;i<3;i++)try{
  const data=localStorage.getItem(lineKey(i))
  if(data)audio.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
    .then(b=>{if(!lineStatus[i]){importedLines[i]=prepareClip(b);lineStatus[i]='已保存'}})
    .catch(()=>{lineStatus[i]='读取失败'})
 }catch{}
}
function clearLine(i){
 silence();delete importedLines[i];lineStatus[i]='默认语音'
 try{localStorage.removeItem(lineKey(i))}catch{}
}
try{voiceEnabled=localStorage.getItem('forest.jpVoice')==='on'}catch{}
function toggleVoice(){
 voiceEnabled=!voiceEnabled
 if(!voiceEnabled&&speaking)speaking.stop()
 try{localStorage.setItem('forest.jpVoice',voiceEnabled?'on':'off')}catch{}
}
function saySkill(i,preview=false){
 if(!audio||(!preview&&!voiceEnabled)||muted||document.hidden||i==null)return
 if(!preview&&(time<nextLine||speaking))return
 if(speaking)speaking.stop()
 const s=audio.createBufferSource(),g=audio.createGain()
 s.buffer=(!sheep&&importedLines[i])||samples[(sheep?'ram':'line')+i]
 speechGain=g;g.gain.value=.0074*voicePct
 s.connect(g).connect(master)
 voices.add(s)
 speaking=s
 s.onended=()=>{voices.delete(s);if(speaking===s)speaking=null}
 if(!preview)nextLine=time+Math.max(5,s.buffer.duration+1.35)
 s.start()
}
function importLine(i){
 const input=document.createElement('input')
 input.type='file'
 input.accept='audio/*'
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  try{
   if(file.size>12e6)throw Error()
   const bytes=new Uint8Array(await file.arrayBuffer())
   importedLines[i]=prepareClip(await audio.decodeAudioData(bytes.buffer.slice(0)))
   lineStatus[i]='本次有效'
   try{
    let data=''
    for(let j=0;j<bytes.length;j+=16384)data+=String.fromCharCode(...bytes.subarray(j,j+16384))
    localStorage.setItem(lineKey(i),btoa(data));lineStatus[i]='已保存'
   }catch{}
   if(mode==='studio'&&demoRow===i+1)saySkill(i,true)
  }catch{lineStatus[i]='需 0.1–10 秒音频'}
 }
 input.click()
}
function lineControls(i,x,y,w){
 const right=x+w/2-12
 function control(left,label,width,action){
  box(left,y,width,40,'#233c43')
  txt(label,left+width/2,y+20,16,'#94ffe3','center')
  btn(left,y,width,40,action)
 }
 control(x-w/2+12,voiceEnabled?'作战语音 开':'作战语音 关',146,toggleVoice)
 y+=46
 const left=x-w/2+12
 control(left,'−',40,()=>voiceVolume(-10))
 txt(voicePct+'%',left+74,y+20,16,white,'center')
 control(left+106,'+',40,()=>voiceVolume(10))
 if(i<0||i>2)return
 if(sheep){txt('仓库录音 · 日语',right-6,y-25,15,white,'right');control(right-98,"试听" ,98,()=>{silence();saySkill(i,true)});return}

 y-=46
 if(importedLines[i])control(right-242,'还原',64,()=>clearLine(i))
 control(right-98,'导入录音',98,()=>importLine(i))
 control(right-172,'试听',68,()=>{silence();saySkill(i,true)})
 txt(lineStatus[i]||'仓库录音 · 日语',right-6,y+65,15,white,'right')
}
