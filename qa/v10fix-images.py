"""Fail-closed atlas coverage + labelled Tekken/reference comparison generator.
Images support human visual review; variance is only a blank-image check.
"""
from pathlib import Path
from PIL import Image, ImageStat, ImageOps, ImageDraw, ImageFont
import json, hashlib
poses='stance idle walk jab cross hook uppercut launcher roundhouse low knee block hurt juggle down ko win lose throw ultimate ultimate-intro'.split()
shots=Path('shots'); refs=Path('../refs/rey-v10')
def valid(im):
 im=im.convert('RGB'); return max(ImageStat.Stat(im).stddev)>20 and sum(max(p)>40 for p in im.getdata())/(im.width*im.height)>.2
assert not valid(Image.new('RGB',(100,100),'black')), 'negative black control failed'
expected=[shots/f'{fighter}-{pose}-{width}-v10fix.png' for fighter in ['titan','ronin'] for pose in poses for width in [1024,512,390]]
expected += [shots/f'{kind}-{width}-v10fix.png' for kind in ['arena','touch'] for width in [1024,512,390]]
manifest=json.loads(Path('qa/v10fix-capture-results.json').read_text()); current=hashlib.sha256(Path('game.js').read_bytes()).hexdigest()
assert manifest['sourceHash']==current,'stale capture build'
rows={row['file']:row for row in manifest['captures']}
for width in [1024,512,390]:
 for kind in ['title','select']:
  p=shots/f'{kind}-{width}-v10fix.png';assert str(p) in rows
  row=rows[str(p)];assert row['screen']==kind and row['sourceHash']==current
  for actor in row['titlePose']:
   assert all(abs(foot[1]+8)<.001 for foot in actor['feet']),'showcase foot not planted'
  assert valid(Image.open(p))
for p in expected:
 assert p.exists(),f'missing capture {p}'
 assert str(p) in rows,f'missing state receipt {p}'
 row=rows[str(p)];assert row['sourceHash']==current and row['rigVersion']==10,f'wrong source/rig {p}'
 with Image.open(p) as im: assert valid(im),f'blank/flat capture {p}'
 if '-juggle-' in p.name: assert row['launched'],f'wrong juggle subject {p}'
 if '-hook-' in p.name: assert row['hook'],f'missing hook pose {p}'
 if '-ultimate' in p.name: assert row['critical'],f'not critical {p}'
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
except OSError: font=ImageFont.load_default()
# The supplied set has no labelled KO photo. The airborne Tekken Advance
# reaction is the closest supplied structural reference, explicitly labelled.
comparisons=[
 ('stance-titan','titan','stance','tekken-stance-01.jpg','Law: staggered, loaded base'),
 ('stance-ronin','ronin','stance','tekken-stance-03.png','Jin compact raised guard'),
 ('jab','ronin','jab','tekken-punch-02.gif','Kazuya jab profile'),
 ('cross','titan','cross','tekken-punch-01.jpg','Steve cross and rear-hand guard'),
 ('roundhouse','ronin','roundhouse','tekken-kick-03.jpg','King roundhouse: turned hip / support knee'),
 ('launcher','titan','launcher','tekken-2d-01.jpg','Tekken Advance high kick'),
 ('juggle','ronin','juggle','tekken-2d-02.jpg','Tekken Advance airborne reaction'),
 ('ko','titan','ko','tekken-2d-02.jpg','Airborne reaction structure; supplied set has no KO photo'),
 ('idle','ronin','idle','tekken-stance-02.png','Heihachi neutral stance (still; motion shown in film)'),
 ('walk','titan','walk','tekken-walk-03.jpg','Tekken 3: weight shift and staggered stride'),
]
for key,fighter,pose,ref,caption in comparisons:
 im=Image.open(shots/f'{fighter}-{pose}-1024-v10fix.png').convert('RGB').crop((175,105,580,497))
 reference=Image.open(refs/ref)
 if ref.endswith('.gif'): reference.seek(min(3,reference.n_frames-1))
 if reference.mode=='RGBA':
  bg=Image.new('RGBA',reference.size,'#d8dce1');bg.alpha_composite(reference);reference=bg.convert('RGB')
 else: reference=reference.convert('RGB')
 sheet=Image.new('RGB',(1240,720),'#202432');draw=ImageDraw.Draw(sheet)
 draw.text((20,12),f'Food-Truck Fury v10fix | {fighter} {pose}',font=font,fill='#ffffff')
 draw.text((645,12),ref,font=font,fill='#ffffff')
 for pic,x in [(im,20),(reference,640)]:
  pic=ImageOps.contain(pic,(580,610));sheet.paste(pic,(x+(580-pic.width)//2,48+(610-pic.height)//2))
 draw.text((20,678),'Actual v10 renderer | staged pose | '+current[:10],font=font,fill='#ced5e4')
 # Split long caption without hiding the reference limitation.
 words=caption.split();lines=['']
 for word in words:
  if len(lines[-1])+len(word)>53:lines.append('')
  lines[-1]+=(' ' if lines[-1] else '')+word
 for n,line in enumerate(lines):draw.text((640,670+n*23),line,font=font,fill='#ced5e4')
 sheet.save(shots/f'compare-{key}-v10fix.png')
print(f'PASS {len(expected)} exact atlas captures with source/state receipts; {len(comparisons)} comparison sheets; black negative control')

# Both fighters and both requested roundhouse references, at the active frame.
sheet=Image.new('RGB',(1600,1000),'#202432'); draw=ImageDraw.Draw(sheet)
for n,(file,label,crop) in enumerate([
 (shots/'titan-roundhouse-1024-v10fix.png','Titan: active horizontal kick + face guard',(210,100,650,490)),
 (refs/'tekken-kick-02.jpg','Fahkumram: hip pivot and guard',None),
 (shots/'ronin-roundhouse-1024-v10fix.png','Ronin: active horizontal kick + face guard',(210,100,650,490)),
 (refs/'tekken-kick-03.jpg','King: support knee and extension',None)]):
 pic=Image.open(file).convert('RGB');pic=pic.crop(crop) if crop else pic
 x=(n%2)*800;y=(n//2)*500
 draw.text((x+20,y+12),label,font=font,fill='white');pic=ImageOps.contain(pic,(760,440));sheet.paste(pic,(x+20+(760-pic.width)//2,y+45+(440-pic.height)//2))
draw.text((20,975),'v10fix actual renderer / staged active frames / '+current[:10],font=font,fill='white');sheet.save(shots/'compare-roundhouse-v10fix.png')
sheet=Image.new('RGB',(1600,1100),'#202432');draw=ImageDraw.Draw(sheet)
for n,(file,label,crop) in enumerate([
 (Path('/home/hatch/workspace/user/files/1000272996_0_6yjl.jpg'),'Rey: rejected live v10 title',(0,639,720,1044)),
 (shots/'title-1024-v10fix.png','New title: grounded separated guard',None),
 (refs/'tekken-stance-01.jpg','Law: staggered support',None),
 (refs/'tekken-stance-03.png','Jin: distinct raised hands',None)]):
 pic=Image.open(file).convert('RGB');pic=pic.crop(crop) if crop else pic;x=(n%2)*800;y=(n//2)*540
 draw.text((x+20,y+12),label,font=font,fill='white');pic=ImageOps.contain(pic,(760,485));sheet.paste(pic,(x+20+(760-pic.width)//2,y+45+(485-pic.height)//2))
draw.text((20,1075),'v10fix title / actual renderer / '+current[:10],font=font,fill='white');sheet.save(shots/'compare-title-v10fix.png')
