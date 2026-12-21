from pathlib import Path
import subprocess,json,base64,numpy as np
bank={}
for op,ids in [('重岳',[26,25,27,28,21,30,32]),('艾雅法拉',[25,26,27,28,23,30,32])]:
 for i,num in enumerate(ids):
  f=next(Path('../6星干员资料').glob(f'{op}-中文配音/默认/CN_{num:03}*.mp3'))
  pcm=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(f),'-ac','1','-ar','32000','-f','f32le','-']),'<f4')
  idx=np.flatnonzero(abs(pcm)>.009)
  pcm=pcm[max(0,idx[0]-1300):idx[-1]+3600]
  x=np.tanh(pcm*.135/max(.025,pcm.std()))
  x[:200]*=np.linspace(0,1,200);x[-500:]*=np.linspace(1,0,500)
  bank[('ram' if op=='艾雅法拉' else 'line')+str(i)]=base64.b64encode((x*29500).astype('<i2')).decode()
  print(op,num,round(len(x)/32000,1))
Path('recordings.json').write_text(json.dumps(bank))
