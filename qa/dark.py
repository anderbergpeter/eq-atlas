import glob, sys, os
from PIL import Image, ImageStat
# pictures that are almost wholly black
for f in sorted(glob.glob(sys.argv[1])):
    im = Image.open(f).convert('L'); w, h = im.size
    part = im.crop((0, int(h*0.12), w, int(h*0.45)))
    m = ImageStat.Stat(part).mean[0]
    if m < 12: print(os.path.basename(f), round(m, 1), end='; ')
print('checked', len(glob.glob(sys.argv[1])))
