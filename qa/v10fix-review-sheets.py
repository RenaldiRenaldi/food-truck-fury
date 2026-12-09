from PIL import Image,ImageOps,ImageDraw
import json
rows=json.load(open('qa/v10fix-motion-results.json'))['rows']
out=Image.new('RGB',(1500,2300),'#202432');d=ImageDraw.Draw(out)
for n,r in enumerate(rows):
 x=n%6*250;y=n//6*230
 im=Image.open(r['file']).crop((210,110,650,505));im=ImageOps.contain(im,(245,200));out.paste(im,(x,y+25));d.text((x+4,y+4),f"{r['id']} {r['kind']} {r['label']}",fill='white')
out.save('shots/motion-review-v10fix.png')

keys=['title','select','titan-idle','ronin-stance','titan-walk','ronin-roundhouse','titan-jab','ronin-cross','titan-launcher','ronin-juggle','titan-ko']
out=Image.new('RGB',(1200,2200),'#202432');d=ImageDraw.Draw(out)
for row,key in enumerate(keys):
 for col,w in enumerate([1024,512,390]):
  im=Image.open(f'shots/{key}-{w}-v10fix.png').convert('RGB');im=ImageOps.contain(im,(390,174));x=col*400;y=row*200
  d.text((x+5,y+2),f'{key} / {w}',fill='white');out.paste(im,(x+5,y+22))
out.save('shots/viewport-review-v10fix.png')
