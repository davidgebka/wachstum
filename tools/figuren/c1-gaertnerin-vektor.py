# Vektorisiert die vier Ansichten der Gärtnerin aus dem externen Entwurf (obere Reihe) für Variante 22 in docs/stil/c1-varianten/varianten.html.
# Jedes Pixel wird der nächsten Farbrolle zugeordnet (REF), geglättet, kleine Inseln der Nachbarfläche zugeschlagen, dann mit vtracer
# in Flächen umgesetzt und die Füllfarben durch Rollen ({S}, {B}, …) ersetzt. Schreibt die Ansichten direkt in varianten.html (const G22).
# Braucht: pip install vtracer scipy numpy pillow.  Aufruf: python3 tools/figuren/c1-gaertnerin-vektor.py
import numpy as np, vtracer, re, json, os, tempfile
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'; TMP = tempfile.mkdtemp()
from PIL import Image, ImageFilter
im=Image.open(ROOT+'docs/stil/entwuerfe/gaertnerin-extern-1.jpg').convert('RGB'); W,H=im.size
REF=[('BG','f4e6c3'),('BG','f6ead0'),('S','f3c68e'),('S','f2cd9e'),('B','91502c'),('B','9d6239'),('B','82502a'),('Bd','774120'),('G','2f6a1e'),('Gl','507e37'),('Gd','3d4f1c'),
     ('R','e62a1c'),('R','cd340f'),('Y','f3a435'),('Sd','de987a'),('Sd','e29373'),('Sd','bc7552'),('P','de8e95'),('K','291c13'),('Bl','c69060'),('Cd','927b60'),('Cd','a79981'),('C','fbf4e8')]
ROLES=sorted(set(r for r,_ in REF),key=[r for r,_ in REF].index)
rc=np.array([[int(h[i:i+2],16) for i in (0,2,4)] for _,h in REF],float); ri=np.array([ROLES.index(r) for r,_ in REF])
a=np.asarray(im.crop((0,0,W,int(H*0.665)))).astype(float); h,w,_=a.shape
lab=ri[np.argmin(((a[:,:,None,:]-rc[None,None])**2).sum(3),2)].astype(np.uint8)
lab=np.asarray(Image.fromarray(lab,'L').filter(ImageFilter.ModeFilter(7))).copy()
# kleine Inseln (Kantenpixel zwischen zwei Flächen) der Nachbarfläche zuschlagen
from scipy import ndimage
for _ in range(2):
    for k in range(len(ROLES)):
        cc,n=ndimage.label(lab==k); 
        if n==0: continue
        area=ndimage.sum(np.ones_like(cc),cc,range(1,n+1))
        for ci in np.where(area<90)[0]+1:
            m=cc==ci; ring=ndimage.binary_dilation(m,iterations=2)&~m; v=lab[ring]
            if len(v): lab[m]=np.bincount(v,minlength=len(ROLES)).argmax()
bgk=ROLES.index('BG'); fgm=lab!=bgk
cuts=[0,676,1282,1887,W]; boxes=[]
for i in range(4):
    m=fgm[:,cuts[i]:cuts[i+1]]; ys,xs=np.where(m); boxes.append((cuts[i]+xs.min(),ys.min(),cuts[i]+xs.max(),ys.max()))
top=min(b[1] for b in boxes)-4; bot=max(b[3] for b in boxes)+4; bw=max(b[2]-b[0] for b in boxes)+8
KEY=[(i*37%256,(i*91+40)%256,(i*151+80)%256) for i in range(len(ROLES))]
out={}
for v,b in zip('fqsb',boxes):
    cx=(b[0]+b[2])//2; x0=cx-bw//2; L=lab[top:bot,x0:x0+bw]
    rgb=np.array(KEY,np.uint8)[L]; Image.fromarray(rgb).save(TMP+f'/k{v}.png')
    c=vtracer.Config(hierarchical='cutout',mode='spline',filter_speckle=6,color_precision=8,layer_difference=4,corner_threshold=60,length_threshold=4.0,splice_threshold=45,path_precision=1); c.convert_file(TMP+f'/k{v}.png',TMP+f'/{v}.svg')
    s=open(TMP+f'/{v}.svg').read(); paths=re.findall(r'<path d="([^"]+)" fill="#([0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?\s*/>',s)
    keyhex={'%02X%02X%02X'%k:r for k,r in zip(KEY,ROLES)}; body=[]
    for d,f,tx,ty in paths:
        r=keyhex.get(f.upper())
        if r is None: r=ROLES[np.argmin([sum((int(f[j:j+2],16)-k[j//2])**2 for j in (0,2,4)) for k in KEY])]
        if r=='BG': continue
        body.append(f"<path fill='{{{r}}}'"+(f" transform='translate({tx},{ty})'" if tx else '')+f" d='{d}'/>")
    out[v]=''.join(body); print(v,len(paths),len(out[v]))
json.dump({'vb':[int(bw),int(bot-top)],'views':out},open(TMP+'/g22.json','w'))
print('vb',bw,bot-top)

page=ROOT+'docs/stil/c1-varianten/varianten.html'; H0=open(page).read()
i=H0.index('const G22 = '); j=H0.index('\n',i)
open(page,'w').write(H0[:i]+'const G22 = '+json.dumps(out,ensure_ascii=False)+';'+H0[j:])
