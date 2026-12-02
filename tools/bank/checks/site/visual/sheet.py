import sys,glob,os
from PIL import Image,ImageDraw
D=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
for lst in sorted(glob.glob(D+'/*_d.list')):
    name=os.path.basename(lst)[:-7]
    cols=[]
    for tag,wid in (('d',440),('m',210)):
        fn=D+'/'+name+'_'+tag+'.list'
        if not os.path.exists(fn): continue
        parts=[p for p in open(fn).read().split('\n') if p]
        ims=[Image.open(p) for p in parts]
        ims=[im.resize((wid,int(im.height*wid/im.width))) for im in ims]
        # chunk into columns of max 1850
        col=[];h=0
        for im in ims:
            if h+im.height>1850 and col: cols.append(col);col=[];h=0
            col.append(im);h+=im.height+3
        if col: cols.append(col)
    W=sum(c[0].width+6 for c in cols);H=max(sum(i.height+3 for i in c) for c in cols)+18
    S=Image.new('RGB',(W,H),'#666');dr=ImageDraw.Draw(S);dr.text((3,3),name,fill='white');x=0
    for c in cols:
        y=18
        for im in c: S.paste(im,(x,y));y+=im.height+3
        x+=c[0].width+6
    S.save(OUT+'/'+(name.strip('_') or 'home')+'.jpg',quality=78)
print('ok')
