import sys,glob
from PIL import Image,ImageDraw
fs=sys.argv[2:]; W,H=500,320; c=3
s=Image.new('RGB',(W*c,H*((len(fs)+c-1)//c)))
for i,f in enumerate(fs):
    im=Image.open(f).resize((W,H)); ImageDraw.Draw(im).text((6,6),f.split('pics')[-1][1:-4],fill=(255,255,0)); s.paste(im,(i%c*W,i//c*H))
s.save(sys.argv[1],quality=80)
