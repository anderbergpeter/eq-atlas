# a contact sheet of phone screenshots: python sheet.py out.jpg prefix [columns]
import sys, glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob(os.path.join('qa', 'pics', 'phone', sys.argv[2] + '*.jpg')), key=os.path.getmtime)
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; w, h = 260, 300
S = Image.new('RGB', (cols * w, ((len(files) + cols - 1) // cols) * h), 'white'); d = ImageDraw.Draw(S)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB'); W, H = im.size; im = im.crop((0, int(H * .08), W, int(H * .58))).resize((w, int(w * H * .5 / W)))
    x, y = (i % cols) * w, (i // cols) * h; S.paste(im.crop((0, 0, w, h)), (x, y)); d.rectangle([x, y, x + w, y + 14], fill='black'); d.text((x + 3, y + 1), os.path.basename(f)[len(sys.argv[2]):-4], fill='white')
S.save(sys.argv[1], quality=82); print(len(files), S.size)
