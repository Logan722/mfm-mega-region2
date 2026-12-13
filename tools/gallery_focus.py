"""Face-aware thumbnail focus for gallery tiles (Dawn, Dec 13 2026: no heads/faces cut in thumbnails).
Computes object-position per photo for 4:5 tiles from YuNet faces and writes img/gallery/focus.json.
Also writes img/gallery/faces.json: the box holding every face (with headroom), 0-1 of width/height,
which the page script uses to frame a thumbnail of any shape (gallery_index.FIT_JS).
Usage: python3 tools/gallery_focus.py /path/to/yunet.onnx"""
import cv2,glob,json,os,sys
TR=4/5
det=cv2.FaceDetectorYN.create(sys.argv[1],'',(320,320),0.75)
out={};faces={}
for f in sorted(glob.glob('img/gallery/*/*.jpg')):
    if f.endswith('-800.jpg'):continue
    im=cv2.imread(f);h,w=im.shape[:2]
    det.setInputSize((w,h));_,fs=det.detect(im);fs=[] if fs is None else [x for x in fs if x[2]>w*0.025]
    key='/'+f[:-4]
    if not len(fs): out[key]=[50,40];continue
    bx0=min(x[0] for x in fs);bx1=max(x[0]+x[2] for x in fs);by0=min(x[1]-0.35*x[3] for x in fs);by1=max(x[1]+1.15*x[3] for x in fs)
    faces[key]=[round(float(v),3) for v in (max(bx0,0)/w,max(by0,0)/h,min(bx1,w)/w,min(by1,h)/h)]
    x0=min(x[0] for x in fs);x1=max(x[0]+x[2] for x in fs)
    y0=min(x[1]-0.6*x[3] for x in fs);y1=max(x[1]+1.4*x[3] for x in fs)
    if w/h>TR:  # crop sides
        vw=h*TR;ex=w-vw;off=min(max((x0+x1)/2-vw/2,0),ex);px=round(off/ex*100) if ex else 50;py=50
    else:       # crop top/bottom
        vh=w/TR;ex=h-vh;c=(y0+y1)/2;off=c-vh/2
        off=min(off,max(y0,0));off=min(max(off,0),ex);py=round(off/ex*100) if ex>1 else 50;px=50
    out[key]=[px,py]
json.dump(out,open('img/gallery/focus.json','w'),indent=0)
json.dump(faces,open('img/gallery/faces.json','w'),indent=0)
print(len(out))
