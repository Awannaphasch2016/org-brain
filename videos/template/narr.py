import json, subprocess, urllib.request, sys, os
ONLY=set(os.environ.get('ONLY','').split(',')) - {''}
sys.path.insert(0,'.')
RUNF=sys.argv[1]; NAME=__import__('pathlib').Path(RUNF).stem; SCENES=json.load(open(RUNF))['scenes']; __import__('os').makedirs(f'audio/{NAME}',exist_ok=True)
URL='https://api.elevenlabs.io/v1/text-to-speech/tKtPl8obOBs5uPMei6yN?output_format=mp3_44100_128'
out=[]; start=0.0; prev_end=0.0
for i,s in enumerate(SCENES):
    f=f'audio/{NAME}/{i:02d}.mp3'
    if not ONLY or str(i) in ONLY or not os.path.exists(f):
      body=json.dumps({'text':s['narr'],'model_id':'eleven_v4','language_code':'th'}).encode()
      req=urllib.request.Request(URL,data=body,headers={'xi-api-key':'proxy-injected','content-type':'application/json'})
      open(f,'wb').write(urllib.request.urlopen(req).read())
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    at=max(start+0.3, prev_end+0.25); end=at+d
    ok = end <= start+s['dur']-0.2
    print(f"{i:02d} {s['id']:8s} scene {start:5.1f}-{start+s['dur']:5.1f} narr {at:5.1f}-{end:5.1f} ({d:.1f}s) {'OK' if ok else 'TOO LONG'}")
    out.append(dict(file=f,at=at,dur=d)); prev_end=end; start+=s['dur']
json.dump(out,open(f'audio/{NAME}/lines.json','w'),indent=1); print('total',start)
