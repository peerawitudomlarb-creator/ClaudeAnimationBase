# Cut the เงาใจดี recording into one clip per line. The narrator read the speaker names aloud: each line is preceded by its
# label (ผู้บรรยาย / คราม / นวล / ดวงดาว), so a line starts after its label and ends before the next one.
import json, re, difflib, subprocess, numpy as np, soundfile as sf
SRC='/root/.claude/uploads/8b70b3d5-c4c5-548f-a435-09b7a3e1cde4/c63dc6e0-_______.mp3'
V='/home/user/ClaudeAnimationBase/out/sh/audio/voices'
A=json.load(open('asr.json')); END=A[-1]['end']
toks=[(t.replace('▁',''),s) for c in A for t,s in zip(c['tokens'],c['ts'])]
rec='';rti=[]
for i,(t,s) in enumerate(toks):
  for ch in t: rec+=ch; rti.append(i)
tstart=[s for _,s in toks]+[END]
D=json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(require("/home/user/ClaudeAnimationBase/src/scenes/sh_dialogue.js").DIALOGUE))']))
LAB={'narrator':'ผู้บรรยาย','nil':'นิล','glare':'แสงจ้า','namwan':'น้ำหวาน'}
norm=lambda s: re.sub(r'[^฀-๿]','',s.replace('นิล','นิน').replace('ำ','ํา').replace('ๆ',''))
exp='';owner=[]
def add(s,tag):
  global exp; s=norm(s); exp+=s; owner.extend([tag]*len(s))
for d in D: add(LAB[d['who']],'L'+d['id']); add(d['text'],d['id'])
sm=difflib.SequenceMatcher(None,exp,rec,autojunk=False); m={}
for a,b,n in sm.get_matching_blocks():
  for k in range(n): m[a+k]=b+k
print('match',round(sum(n for *_,n in sm.get_matching_blocks())/len(exp),3))
a,sr=sf.read('up.wav',dtype='float32')
h=sr//50; n=len(a)//h; e=20*np.log10(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1))+1e-6)
thr=np.percentile(e,15)+6; sil=e<thr
def snap_start(t):
  i=int(t*50)
  for k in range(i,max(i-25,0),-1):
    if sil[k]: return (k+1)/50
  return t-0.05
def snap_end(t):
  i=min(int(t*50),n-1); k=i
  while k>i-50 and not (sil[k] and sil[k-1]): k-=1
  if k<=i-50: return t
  while k>0 and sil[k-1]: k-=1
  return k/50
def tm(tag, last=False):
  idx=[i for i,o in enumerate(owner) if o==tag and i in m]
  if not idx: return None
  return tstart[rti[m[idx[-1] if last else idx[0]]]]
def after_label(tl, limit):   # end of the spoken label, then the first sound after the pause
  k=int((tl+.15)*50)
  while k<n-1 and not (sil[k] and sil[k+1]): k+=1
  gap=k
  while k<n-1 and sil[k]: k+=1
  return k/50 if (k-gap)>=8 and k/50<=limit+.05 else None
ids=[d['id'] for d in D]; out={}
for j,k in enumerate(ids):
  first=tm(k); lab=tm('L'+k,True)
  al=after_label(lab,first) if lab is not None else None
  s2=min(al,snap_start(first)) if al else snap_start(first)
  k0=int(s2*50)
  while k0<n-1 and e[k0]<-38 and k0<int((first+.3)*50): k0+=1
  s2=max(s2,k0/50-.04)
  if j+1<len(ids):
    nl=tm('L'+ids[j+1]); nxt=nl if nl is not None else tm(ids[j+1])
    t2=snap_end(nxt)
    if t2<s2+.3: t2=nxt-.05
  else: t2=END
  s2={'04':27.12,'17':110.94,'20':130.54}.get(k,s2)
  out[k]=(round(s2,2),round(t2,2))
  print(k,out[k],round(t2-s2,2),D[j]['max'],D[j]['text'][:30])
json.dump(out,open('cuts.json','w'))
import os; os.makedirs(V,exist_ok=True)
for k,(s,t) in out.items():
  subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{max(0,s-0.04):.3f}','-to',f'{t+0.1:.3f}','-i',SRC,
   '-af','silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse,apad=pad_dur=0.06,aresample=44100','-ac','1',f'{V}/{k}.wav'],check=True)
