from PIL import Image, ImageDraw
from pathlib import Path
ref=Image.open('../refs/ref-00-concept-food-truck-fury.webp').convert('RGB')
files=list(Path('shots').glob('*-v4.png'))
for path in files:
 im=Image.open(path).convert('RGB');w=im.width;rh=round(w*ref.height/ref.width)
 out=Image.new('RGB',(w*2,max(im.height,rh)+30),'#171b2c');out.paste(ref.resize((w,rh)),(0,30));out.paste(im,(w,30));d=ImageDraw.Draw(out);d.text((12,8),'REF-00',fill='white');d.text((w+12,8),path.stem,fill='white');out.save('shots/comparison-'+path.stem+'.jpg',quality=88)
# Every new screenshot alongside ref at contact-sheet size, for full venue review.
thumbs=[]
for path in sorted(Path('shots').glob('comparison-*-v4.jpg')):
 im=Image.open(path);im.thumbnail((1024,360));thumbs.append(im.copy())
for group in range(0,len(thumbs),6):
 out=Image.new('RGB',(2048,1080),'#171b2c')
 for i,im in enumerate(thumbs[group:group+6]):out.paste(im,((i%2)*1024,(i//2)*360))
 out.save(f'shots/review-sheet-{group//6+1}-v4.jpg',quality=90)
print('Compared',len(files),'new screenshots with ref-00')
