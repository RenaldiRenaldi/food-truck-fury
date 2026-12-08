from pathlib import Path
from PIL import Image, ImageStat

def valid(im):
 im=im.convert('RGB');return max(ImageStat.Stat(im).stddev)>20 and sum(max(p)>40 for p in im.getdata())/(im.width*im.height)>.2
assert not valid(Image.new('RGB',(100,100),'black')), 'negative black control failed'
paths=list(Path('shots').glob('*-v9.png'))
for p in paths:
 with Image.open(p) as im: assert valid(im), f'blank/flat capture: {p}'
assert len(paths)>=75,len(paths)
print(f'PASS {len(paths)} fresh captures, blank-image negative control')
