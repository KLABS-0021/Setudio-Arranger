import subprocess,os,numpy as np,json,concurrent.futures as cf
SR=44100;N='C Db D Eb E F Gb G Ab A Bb B'.split();U='https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'
nn=lambda m:N[m%12]+str(m//12-1)
I={'guitar':('acoustic_guitar_steel',range(40,89,3)),'bass':('electric_bass_finger',range(25,65,3)),'flute':('flute',range(60,97,3)),'strings':('string_ensemble_1',range(36,94,4)),'organ':('rock_organ',range(36,97,4)),'epiano':('electric_piano_1',range(33,94,4)),'sax':('tenor_sax',range(36,85,3)),'synth':(None,range(36,97,5))}
os.makedirs('raw',exist_ok=True)
def dl(a):
    i,m=a;p=f'raw/{i}-{m}.mp3'
    if not os.path.exists(p) or os.path.getsize(p)<2000:subprocess.run(['curl','-sf','--retry','3','-o',p,f'{U}{i}-mp3/{nn(m)}.mp3'],check=True)
jobs=[('baritone_sax' if k=='sax' and m<=51 else i,m) for k,(i,r) in I.items() if i for m in r]
with cf.ThreadPoolExecutor(8) as x:list(x.map(dl,jobs))
def rd(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def trim(x):
    pk=abs(x).max();i=int(np.argmax(abs(x)>pk*.01));return x[max(0,i-88):]
def rms(x,a=.15,b=1.0):
    X=np.fft.rfft(x[int(a*SR):int(b*SR)]);f=np.fft.rfftfreq(int(b*SR)-int(a*SR),1/SR);w=(12194**2*f**4)/((f**2+20.6**2)*np.sqrt((f**2+107.7**2)*(f**2+737.9**2))*(f**2+12194**2)+1e-9);return np.sqrt((abs(X*w)**2).sum()*2)/len(X)
def loop(x,s=.95):                      # crossfade the end of a stretch into its beginning, then repeat it: no bump when it goes round
    a=int(s*SR);F=int(.22*SR);best=None;ref=x[a-F:a];hi=min(len(x)-int(.35*SR),a+int(1.5*SR))
    for L in range(int(.75*SR),hi-a,3):
        y=x[a+L-F:a+L];c=float(ref[::4]@y[::4])/np.sqrt(float(ref[::4]@ref[::4])*float(y[::4]@y[::4])+1e-12)
        if best is None or c>best[0]:best=(c,L)
    c,L=best;w=np.linspace(0,1,F);wi,wo=(w,1-w) if c>.6 else (np.sin(w*np.pi/2),np.cos(w*np.pi/2))
    y=x[:a+L].copy();y[-F:]=x[a+L-F:a+L]*wo+x[a-F:a]*wi;ext=y[a:a+int(.3*SR)];return np.concatenate([y,ext]),c,L/SR
def synth(m):
    L=2.0;T=np.arange(int((.5+L+.3)*SR))/SR;f0=440*2**((m-69)/12);o=np.zeros_like(T);rng=np.random.default_rng(m)
    fc=700+3.2*f0;env=np.exp(-T/.22)
    for c,g in((-9,.8),(-4,1),(0,1),(4,1),(9,.8)):
        f=round(f0*2**(c/1200)*L)/L;k=1
        while k*f<9000 and k<60:
            q=k*f;st=1/(1+(q/fc)**3);br=1/(1+(q/(fc*3))**3);o+=g/k*(st+(br-st)*env)*np.sin(2*np.pi*q*T+rng.uniform(0,6.28));k+=1
    f=round(f0/2*L)/L if m>=48 else 0
    if f:o+=.6*np.sin(2*np.pi*f*T)
    return o*np.minimum(1,T/.008)*(.72+.28*np.exp(-T/.35)),L
piano=[rms(trim(rd(f'/home/claude/app/site/piano/{m}.mp3'))) for m in range(45,70,3)];PR=np.mean(piano);out={};print('piano',PR)
for k,(i,r) in I.items():
    X={};LP={}
    for m in r:
        if not i:x,L=synth(m);LP[m]=(.55,L)
        else:
            x=trim(rd(f"raw/{'baritone_sax' if k=='sax' and m<=51 else i}-{m}.mp3"))
            if k in('flute','strings','organ','sax'):
                if k=='organ' or 1:x,c,L=loop(x,1.0 if k=='strings' else .9);LP[m]=((1.0 if k=='strings' else .9)+.08,L)
                if c<.5:print(k,m,'weak loop',round(c,2))
            else:
                n=min(len(x),int(3.3*SR));x=x[:n].copy();q=int(.25*SR);x[-q:]*=np.linspace(1,0,q)
        X[m]=x
    R={m:rms(x) for m,x in X.items()};lo,hi={'bass':(28,45),'flute':(66,82)}.get(k,(45,70));av=np.mean([v for m,v in R.items() if lo<=m<=hi]);G=PR/av*{'strings':1.05,'organ':.62,'synth':.85,'sax':1.05,'flute':1.35,'bass':1.5,'guitar':1.1,'epiano':1.05}[k]
    os.makedirs(f'out/{k}',exist_ok=True)
    for m,x in X.items():
        g=G*(R[m] and (av/R[m])**.5)     # even out loud and soft samples halfway
        y=x*g;p=abs(y).max()
        if p>.98:y*=.98/p
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','64k',f'out/{k}/{m}.mp3'],input=y.astype(np.float32).tobytes(),check=True)
    out[k]={'n':list(X),'l':[[round(a,3),round(b,5)] for a,b in LP.values()]};print(k,len(X),'peak',round(max(abs(x).max()*G for x in X.values()),2))
json.dump(out,open('snd.json','w'),separators=(',',':'))
# one file per instrument: its notes one after another, with their sizes in snd.json
for k,v in out.items():
    v['b']=[os.path.getsize(f'out/{k}/{m}.mp3') for m in v['n']];os.makedirs('pack',exist_ok=True)
    with open(f'pack/{k}.mp3','wb') as f:
        for m in v['n']:f.write(open(f'out/{k}/{m}.mp3','rb').read())
json.dump(out,open('snd.json','w'),separators=(',',':'))
