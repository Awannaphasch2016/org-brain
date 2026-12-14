import json,subprocess
L=json.load(open('audio/lines.json')); ins=[];flt=[]
for i,l in enumerate(L):
    ins+=['-i',l['file']]; ms=int(l['at']*1000); flt.append(f'[{i+1}:a]adelay={ms}|{ms}[a{i}]')
f=';'.join(flt)+';'+''.join(f'[a{i}]' for i in range(len(L)))+f'amix=inputs={len(L)}:normalize=0,apad,atrim=0:90,loudnorm=I=-16:TP=-1.5[out]'
subprocess.check_call(['ffmpeg','-v','error','-y','-i','video.mp4',*ins,'-filter_complex',f,'-map','0:v','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','walkthrough9.mp4'])
