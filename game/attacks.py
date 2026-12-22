# Key poses: frame, torso offset, elevation, stance width, rear and lead wrist, lifted foot.
guard=(0,0,8,-13,6,13,2,0)
poses=[
{0:guard,2:(-3,-1,9,-14,7,10,6,1),4:(6,1,12,-5,6,28,-2,0),6:(5,1,12,-7,5,27,-1,0),10:(1,0,10,-11,7,16,3,0),15:guard},
{0:guard,2:(-4,-2,11,-17,8,10,7,3),4:(6,0,13,-10,8,29,-4,0),6:(3,-2,14,4,6,13,6,0),8:(7,-1,14,25,4,12,9,0),10:(2,-3,14,-14,6,9,7,0),12:(8,1,15,-12,8,30,-3,0),13:(7,1,15,-9,7,30,-3,0),15:guard},
{0:guard,3:(-3,-4,14,4,8,14,10,0),5:(0,-3,15,-19,8,24,7,0),8:(0,1,14,-29,-5,29,-5,1),11:(0,4,8,-21,-21,21,-21,12),13:(0,2,8,-18,-16,18,-16,7),15:guard},
{0:guard,2:(-4,-4,13,-18,6,12,9,0),5:(-3,12,7,-20,-12,17,-20,11),7:(1,14,8,-18,-18,18,-25,14),8:(5,8,11,-20,-8,25,-10,7),9:(8,-5,17,-22,-8,17,21,0),11:(7,-5,17,-20,-6,17,21,0),13:(3,-3,13,-14,3,14,14,0),15:guard},
{0:guard,2:(-2,-1,10,-11,4,8,6,2),4:(5,0,12,-10,7,27,-2,0),6:(2,-2,12,3,6,11,6,0),9:(7,1,13,24,2,12,9,0),11:(5,0,12,20,2,14,8,0),15:guard}]
# Cross guard, recoil, driving straight. Low slipping step with protected chin.
poses.extend([
 {0:guard,3:(-3,-2,11,9,-5,14,-9,0),5:(-6,-4,13,11,-6,16,-7,0),
  6:(-4,-4,13,9,-5,14,-8,0),8:(8,1,16,-6,3,31,-4,0),
  10:(7,0,15,-8,1,29,-4,0),13:(1,-1,11,-6,5,16,-1,2),15:guard},
 {0:guard,3:(-4,-6,10,3,-3,12,-6,4),7:(5,-4,16,-12,4,16,-6,9),
  10:(7,-3,17,-14,5,14,-4,3),12:(4,-5,14,-5,4,13,-3,0),15:guard}
])
# Brace on contact (8), absorb (10), deflect upward (13), join counter.
poses.append({0:guard,4:(-3,-5,10,-8,6,16,3,5),6:(0,-4,13,10,-4,21,0,2),
 8:(1,-3,15,18,-10,23,-2,0),10:(-7,-11,18,15,-6,22,-10,0),
 12:(3,-2,16,5,4,25,-14,0),13:(5,2,15,-2,4,17,-23,0),
 14:(0,1,14,4,0,12,-21,0),15:poses[5][5]})
def pose(keys,t):
 a=max(j for j in keys if j<=t);b=min(j for j in keys if j>=t)
 return [round(x+(y-x)*(t-a)/max(1,b-a)) for x,y in zip(keys[a],keys[b])]
def attacks(heads):
 from PIL import Image,ImageDraw,ImageFilter
 sheet=Image.new('RGBA',(128*16,128*len(poses)))
 black='#12131f';gold='#f5b954';white='#fff4d7'
 for typ,keys in enumerate(poses):
  for t in range(16):
   a=Image.new('RGBA',(128,128));d=ImageDraw.Draw(a)
   dx,z,span,lx,ly,rx,ry,lift=pose(keys,t)
   x=64+dx;y=83-z;hip=64+dx//2;belt=y+11
   def stroke(points,*layers):
    for w,col in layers:d.line(points,col,w,joint='curve')
   def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
   def poly(c,*p):d.polygon(p,c)
   for j in [-1,1]:
    foot=64+j*span;v=115-max(0,z-4)-(lift if j>0 else 0)
    knee=foot+4+(lift//2 if j>0 else 0)
    leg=[(hip+j*4,belt+1),(knee,(v+belt)//2-2),(foot,v-4)]
    stroke(leg,(12,black),(10,'#a68572'),(8,'#e3c49e'),(5,white))
    stroke([(knee-4,leg[1][1]-1),(knee,leg[1][1]+2),(knee+3,leg[1][1])],(1,'#ab7c60'))
    rect(foot-4,v-6,9,6,black);rect(foot-4,v-6,9,1,gold);rect(foot-4,v-2,12,3,black);rect(foot-3,v,10,1,'#d5995b')
   poly(black,x-10,y,hip-8,belt+3,hip-28,belt+13,hip-10,belt+11,hip,belt,hip+14,belt+10,x+9,y)
   stroke([(hip-24,belt+12),(hip-8,belt+8),(x-6,y)],(1,gold))
   stroke([(x,y),(hip,belt)],(19,black),(13,'#ad7957'),(10,white))
   stroke([(x+6,y),(hip-4,belt)],(3,'#704538'),(1,gold))
   tail=belt-6-dx+z//2
   stroke([(hip+8,belt),(hip-10,belt),(hip-21,belt+3),(hip-35,tail),(hip-48,tail+2)],(5,'#721c2c'),(3,'#e33122'),(1,'#ff9051'))
   rect(hip+2,belt-2,6,5,gold);rect(hip+3,belt-1,4,3,black)
   for j,u,v in [(1,rx,ry),(-1,lx,ly)]:
    sx=x+j*8;wx=x+u;wy=y+v
    ex=(sx+wx)//2+j*(2 if abs(u)>19 else 5);ey=(y+wy)//2+(2 if abs(u)>20 else 6)
    stroke([(sx,y),(ex,ey),(wx,wy)],(10,black),(7,'#443841'),(3,'#906445'),(1,gold))
    stroke([(sx-4,y+1),(sx,y-2),(sx+4,y+1)],(3,black),(1,gold))
    palm=typ==2 and 5<=t<=13
    rect(wx-4,wy-4,9,10,black);rect(wx-3,wy-3,7,6,'#cb7949');rect(wx-3,wy-3,6,4,'#ffcb86')
    for n in range(3):rect(wx-3+2*n,wy-(7 if palm else 3),1,6 if palm else 2,white)
    rect(wx-4,wy,3,2,'#eea771');rect(wx-3,wy+4,7,1,gold)
   a.alpha_composite(heads['front' if typ==2 and 4<t<14 else 'quarter'],(x-22,y-34))
   for col in [black,'#ffdb83']:
    out=Image.new('RGBA',a.size,col);out.putalpha(a.getchannel('A').filter(ImageFilter.MaxFilter(3)));out.alpha_composite(a);a=out
   sheet.alpha_composite(a,(128*t,128*typ))
 return sheet
