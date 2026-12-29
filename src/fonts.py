import json,glob
from fontTools import subset
from fontTools.ttLib import TTFont
D='/home/claude/fonts_dl/x/expo-google-fonts-'
g=lambda p:glob.glob(D+p)[0]
SETS={ # id: name, note, regular, semibold, bold, scale regular, scale bold
'stage':('Bold stage',g('barlow-0*/package/500Medium/*Medium.ttf'),g('barlow-0*/package/600SemiBold/*SemiBold.ttf'),g('barlow-condensed-*/package/700Bold/*Bold.ttf'),1,1.2),
'modern':('Modern studio',g('manrope-*/package/500Medium/*.ttf'),g('manrope-*/package/700Bold/*.ttf'),g('manrope-*/package/800ExtraBold/*.ttf'),.95,.96),
'classic':('Classic songbook',g('source-sans-3-*/package/400Regular/*.ttf'),g('source-sans-3-*/package/600SemiBold/*.ttf'),g('libre-baskerville-*/package/700Bold/*Bold.ttf'),1.04,.86),
'hand':('Handwritten chart',g('kalam-*/package/400Regular/*.ttf'),g('kalam-*/package/700Bold/*.ttf'),g('kalam-*/package/700Bold/*.ttf'),1.06,1.06)}
CH=[*range(32,127),*range(160,384),0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2022,0x2026]
out={}
for k,(n,r,s,b,kr,kb) in SETS.items():
    o={'n':n,'kr':kr,'kb':kb}
    for t,p in(('r',r),('s',s),('b',b)):
        f=TTFont(p);opt=subset.Options();opt.layout_features=['kern','mark','mkmk','ccmp','locl'];opt.name_IDs=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14];opt.notdef_outline=True;opt.hinting=False
        q=subset.Subsetter(opt);q.populate(unicodes=CH);q.subset(f)
        for rec in f['name'].names:                    # renamed copy: the licence reserves some original names
            if rec.nameID in(1,3,4,16):rec.string=f'Setudio {k} {t}'
            if rec.nameID==6:rec.string=f'Setudio-{k}-{t}'
        q=f'site/fonts/{k}-{t}.ttf';f.save(q)
        if t!='s':
            c=f.getBestCmap();h=f['hmtx'];u=f['head'].unitsPerEm;o['w'+t]=[round(h[c[i]][0]*1000/u) if i in c else 0 for i in CH]
            miss=[chr(i) for i in CH if i not in c];print(k,t,'missing',''.join(miss)[:60],'cap',f['OS/2'].sCapHeight/u if hasattr(f['OS/2'],'sCapHeight') else None)
    out[k]=o
json.dump({'ch':''.join(map(chr,CH)),'sets':out},open('fonts.json','w'),ensure_ascii=False,separators=(',',':'))
