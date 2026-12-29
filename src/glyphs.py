from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import json
F=TTFont('/usr/local/lib/python3.13/site-packages/verovio/data/fonts/Bravura.woff2');gs=F.getGlyphSet();cm=F.getBestCmap();k=4/F['head'].unitsPerEm
r=lambda v:('%.3f'%v).rstrip('0').rstrip('.') or '0'
out={}
for n,c in dict(clef=0xE050,flat=0xE260,sharp=0xE262,nat=0xE261,bass=0xE062,h1=0xE0A2,h2=0xE0A3,h4=0xE0A4,r1=0xE4E3,r2=0xE4E4,r4=0xE4E5,r8=0xE4E6,r16=0xE4E7,r32=0xE4E8,u8=0xE240,d8=0xE241,u16=0xE242,d16=0xE243,u32=0xE244,d32=0xE245,segno=0xE047,coda=0xE048,dp=0xE520,dm=0xE521,df=0xE522,ds=0xE524,dz=0xE525,ferm=0xE4C0,acc=0xE4A0,stac=0xE4A2,ten=0xE4A4,marc=0xE4AC,mq=0xECA5,mh=0xECA3,me=0xECA7,mdot=0xECB7,**{f't{i}':0xE080+i for i in range(10)}).items():
    p=DecomposingRecordingPen(gs);gs[cm[c]].draw(p);d=''
    for op,a in p.value:
        L={'moveTo':'M','lineTo':'L','curveTo':'C','closePath':'Z','endPath':'Z'}[op];d+=L+' '.join(r(x*k)+' '+r(-y*k) for x,y in a)
    out[n]=[d,round(gs[cm[c]].width*k,3)]
s=json.dumps(out,separators=(',',':'));open('glyphs.json','w').write(s);print(len(s),{a:b[1] for a,b in out.items()})
