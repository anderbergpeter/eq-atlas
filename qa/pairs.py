# a page with the pairs side by side: python pairs.py phone|desk
import sys, os, glob
dev = sys.argv[1]; d = os.path.join('qa', 'pics', 'phone')
for f in glob.glob(os.path.join(d, f'pairs-{dev}-*')): os.remove(f)
ids = sorted({os.path.basename(f)[len(f'pr-{dev}-'):-7] for f in glob.glob(os.path.join(d, f'pr-{dev}-*-33.jpg'))})
w, h, top = (300, 330, 50) if dev == 'phone' else (400, 300, 0)
cells = ''.join(f'<div style="width:{w}px;height:{h}px;overflow:hidden;position:relative;border-{"right" if v == "33" else "left"}:3px solid #f0f"><img src="pr-{dev}-{i}-{v}.jpg" style="width:{w}px;position:absolute;top:-{top}px"><b style="position:absolute;left:0;top:0;background:#000;color:#fff;font:12px sans-serif">{i} 0.1.{v}</b></div>' for i in ids for v in ('32', '33'))
per = 3 if dev == 'phone' else 2
open(os.path.join(d, 'pairs.html'), 'w').write(f'<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;width:{per * 2 * (w + 3)}px">' + cells)
print(len(ids), per * 2 * (w + 3), -(-len(ids) // per) * h)
