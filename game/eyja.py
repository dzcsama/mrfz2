from PIL import Image, ImageDraw,ImageFilter
from math import sin,cos,pi
# Frame, grip x/y, staff tilt, shoulder offset x/y, free hand x/y
rest=(0,69,54,5,0,0,25,57)
casts=[
 [rest,(3,65,59,9,-1,1,29,52),(7,70,49,17,1,0,20,60),(9,71,52,16,2,1,19,59),(12,68,56,9,1,1,21,58)],
 [rest,(3,63,60,11,0,1,32,54),(7,74,46,3,0,-2,15,35),(10,73,47,4,0,-2,16,37),(13,70,51,7,0,-1,19,52)],
 [rest,(4,72,45,4,-1,-1,19,42),(7,62,61,25,1,1,17,51),(9,61,63,26,2,2,16,53),(12,66,58,16,1,1,21,58)],
 [rest,(3,63,62,18,-1,2,34,59),(7,76,44,-2,0,-2,17,29),(9,74,45,0,0,-2,15,31),(12,70,50,8,0,-1,17,46)]
]
leap=[rest,(3,64,62,19,-3,5,26,50),(7,58,51,24,-6,-3,18,43),
      (10,54,45,14,-5,-4,17,52),(13,66,61,16,3,4,21,58)]
def joints(row,i):
 if row==5:
  t=i*pi/8
  y=round(1.35*cos(2*t))
  swing=round(4*sin(t))
  return 69-swing,52+y,9+swing,1,y,24+swing,54+y+swing
 if row==4:
  breath=round(sin(i*pi/8))
  return 69,54+breath,5,0,breath,25,57+breath
 # Low slide, staff held across the knees. Back leap uses a separate row.
 keys=[rest,(3,62,63,21,4,6,23,56),(7,59,66,28,6,9,14,57),
       (10,61,65,26,5,8,14,60),(13,68,59,14,2,3,20,55)] if row==8 else leap if row==9 else casts[row]
 for a,b in zip(keys,keys[1:]+[(15,*keys[0][1:])]):
  if i<=b[0]:
   u=(i-a[0])/(b[0]-a[0])
   return tuple(round(x+(y-x)*u*u*(3-2*u)) for x,y in zip(a[1:],b[1:]))
def tip(row,i):
 hx,hy,dx,*_=joints(row,i)
 return hx+dx,hy-round((33**2-dx**2)**.5)
def anchors():
 return [[[(x-44)*2,(y-87)*2] for x,y in map(lambda i:tip(row,i),range(16))] for row in range(6)]
def pose(row,i,layer="full"):
 a=Image.new('RGBA',(96,96));d=ImageDraw.Draw(a)
 def P(c,*xy):d.polygon(xy,'#'+c)
 def L(c,*xy,w=1):d.line(xy,'#'+c,width=w)
 def B(c,*xy):d.rectangle(xy,'#'+c)
 def O(c,*xy):d.ellipse(xy,'#'+c)
 ink='251d32';hair='784235';light='d38b68';mid='aa6249';red='c43139';silk='fff4df';sh='c9bac0';skin='ffd5ad';gold='ffbb68'
 t=i*pi/8
 hx,hy,dx,lean,y,free_x,free_y=joints(row,i)
 power=sin(pi*i/15)**2 if row<4 else 0
 wind=round(power*[4,7,5,10][row]) if row<4 else (7 if row in (5,8,9) else 0)
 sway=round(2*sin(t*2 if row==5 else t))
 # Curls and ribbon tips lag the shoulder.
 P('592f39',28,24,59,28,61,46,67,55,61,53,64,62,40,66,20,62,24,52,15,55,24,40)
 for j in range(3):
  h=35+j*9+y
  x=13-j-round(wind*.42)
  v=h+round(3*sin(t-j*.8))-wind
  P(hair,38,h-4,25,h-5,x,v,x-4,v-5,x-4,v+3,x+3,v+7,x+10,v+5,17,h+10,30,h+6,38,h)
  P(mid,35,h-3,24,h-3,x,v+2,x-4,v-3,x-2,v+3,x+4,v+5,26,h+2)
  L(light,x,v+2,x+4,v+3,x+9,v+1)
  L('efb281',22,h-2,26,h-3)
 torso=a;a=Image.new("RGBA",a.size);d=ImageDraw.Draw(a)
 # Separate planted feet and airborne stride, with articulated knees.
 for side in [1,-1]:
  phase=t if side==1 else t+pi
  stride=round(10*sin(phase)) if row==5 else 0
  lift=round(6*max(0,cos(phase))) if row==5 else 0
  b=44+side*(2 if row==5 else 7)+stride
  k=44+side*5+round(stride*.48)+lift+max(y,0)
  if row==8:
   crouch=sin(pi*i/15)**.7
   b+=round(side*9*crouch)
   k+=round((side*5+3)*crouch)
  foot=87-lift
  L('bb7769',44+side*5,63,k,74-lift//2,b,foot-4,w=7)
  L(skin,k-1,68,k,74-lift//2,w=5)
  L(ink,k,73-lift//2,b,foot-3,w=8)
  L('57415b',k-2,75-lift//2,b-2,foot-4,w=3)
  B(ink,b-4,foot-4,b+6,foot)
  B('815466',b,foot-4,b+4,foot-3)
  L('cb895f',b-3,foot-1,b+5,foot-1)
  B('9c273b',k-4,73-lift//2,k+3,74-lift//2)
  B(gold,k+1,73-lift//2,k+2,74-lift//2)
 if layer=="legs":return outline(a)
 if layer=="full":torso.alpha_composite(a)
 a=torso;d=ImageDraw.Draw(a)
 # Pleated hem, lining and belted bodice.
 hem=round(y*.5)
 P('34253f',32+lean,42+y,54+lean,41+y,56,54,66,66+hem,53,70+hem,32,70+hem,22,66+hem,34,54)
 for n in range(-2,3):
  x=44+n*8
  h=68+hem-abs(n)
  P('685375',44+n*4,54,x+3,h,x-4,h)
  P('97798e',44+n*4,56,x-1,h-3,x-3,h-3)
  L('f5bf89',x-3,h-1,x+2,h-1)
  O('392a46',x-4,h,x+3,h+3)
 P('45314d',31+lean,43+y,56+lean,43+y,53,54,35,54)
 P('f9e1c8',36+lean,44+y,52+lean,44+y,46,53)
 B(ink,34,53,54,55);B(gold,44,53,48,55);B(hair,45,54,47,54)
 for x in (41,50):L('dd9959',x,56,x-1,63)
 # Lined travelling cape.
 v=74+sway-wind
 P('98657a',32,43,39,46,34,62,20,v-3,7,v,16,63-wind,18,53)
 P(sh,31,44,37,46,31,61,18,v-4,8,v-1,19,57-wind)
 P(silk,30,45,32,52,25,61,10,v-2,21,55-wind)
 L('fff6df',18,v-5,25,62,31,58)
 L(gold,10,v-1,18,v-3,27,64)
 # Staff shaft with metal collars and a capped ferrule.
 tx,ty=tip(row,i)
 bx,by=2*hx-tx,2*hy-ty
 L(ink,bx,by,tx,ty,w=5);L('966044',bx,by,tx,ty,w=3);L('ffc27a',bx-1,by,tx-1,ty)
 for q in (.04,.37,.62,.81):
  cx,cy=round(bx+(tx-bx)*q),round(by+(ty-by)*q)
  L(gold,cx-2,cy-round(dx/15),cx+2,cy+round(dx/15),w=2)
 O(ink,bx-2,by-2,bx+2,by+2);B(gold,bx-1,by-1,bx+1,by)
 # Scarf clasp and wind-swept tails.
 v=53+sway-wind
 P('912643',44,45+y,25,48,12,v,4,v-4,10,v+4,28,54,45,50+y)
 P('e63638',40,46+y,26,49,12,v+1,6,v-2,12,v+3,29,52)
 L('ff8b5b',13,v+1,24,50)
 P(red,34+lean,43+y,55+lean,43+y,47+lean,49+y,36+lean,48+y)
 x=43+lean
 P(gold,x-4,47+y,x,44+y,x+4,47+y,x,51+y)
 B('b02437',x-1,46+y,x+1,48+y);B(silk,x-1,46+y,x,46+y)
 # Bent elbows and embroidered cuffs.
 for side in [-1,1]:
  ex,ey=(hx,hy) if side==1 else (free_x,free_y)
  sx,sy=44+lean+side*8,46+y
  mx,my=(sx+ex)//2,(sy+ey)//2+4
  for color,w,off in [('80546a',13,1),(sh,12,0),(silk,9,-1)]:
   L(color,sx,sy+off,mx,my+off,ex,ey+off,w=w)
   O(color,mx-w//2,my+off-w//2,mx+w//2,my+off+w//2)
  cx=ex-side*4
  cy=ey+round((my-ey)*.38)
  L('a12849',cx-side*2,cy-5,cx+side,cy+5,w=4)
  L('ff6548',cx-side*2,cy-4,cx,cy+2,w=2)
  B(gold,cx-1,cy,cx+1,cy+1)
  O('ab5b58',ex-3,ey-2,ex+3,ey+3)
  O(skin,ex-2,ey-2,ex+3,ey+1)
  L('fff1cb',ex-1,ey-2,ex+1,ey-2)
 for j in [-1,1]:
  L(ink,tx,ty+10,tx+6*j,ty+2,tx+j*6,ty-6,w=3)
  L(gold,tx,ty+8,tx+5*j,ty+1,tx+6*j,ty-5)
  B(silk,tx+6*j-1,ty-6,tx+6*j,ty-5)
 P('af2241',tx-4,ty,tx,ty-10,tx+4,ty,tx,ty+6)
 P('ff633e',tx-3,ty,tx,ty-9,tx+1,ty,tx,ty+4)
 P('ffcc69',tx-2,ty,tx,ty-7,tx,ty+2)
 L(silk,tx,ty-4,tx,ty)
 # Keep facial landmarks together and delay the head by half a frame.
 body=a;a=Image.new('RGBA',a.size);d=ImageDraw.Draw(a)
 O('643340',24,11,63,46);O(mid,26,11,62,42)
 O('d58069',31,18,62,45);O('ffbd94',32,20,61,44);O('ffe0b9',34,24,61,43)
 # Use the same facial centre for both eyes and both mouth shapes.
 centre=48
 for side in (-1,1):
  j=centre+6*side
  L('ab624f',j-2,29,j+2,29)
  if row==4 and i==12:
   L('5e2d39',j-3,35,j-1,36,j+1,36,j+3,35)
  else:
   B('fff4db',j-3,33,j+3,36)
   B('662a3e',j-2,32,j+2,36)
   B('bc4757',j-2,35,j+2,36)
   B('522438',j-1,33,j+1,35)
   L('fa915d',j-1,37,j+1,37);B('ffcf78',j+1,36,j+2,36)
   B(ink,j-2,31,j+2,32)
   L(ink,j+3*side,32,j+3*side,33)
   B('ffffff',j-2,32,j-1,33);B(silk,j+1,35,j+1,35)
  L('f19982',j+side,38,j+3*side,38)
 if row in (1,3) and 5<=i<=9:
  B('92394a',centre-1,39,centre+1,41)
  B('ff926e',centre-1,41,centre+1,41)
 else:
  L('a64f52',centre-1,40,centre+1,40)
 # Folded ears and spiralled horns with raised ridges.
 for j in [-1,1]:
  cx=44+j*17
  ear=26+round(sway*.5)-round(power*2)
  P(hair,cx,23,cx+j*13,ear,cx+j*8,ear+6,cx,32)
  P('efad7b',cx,26,cx+j*10,ear+1,cx+j*6,ear+4,cx,30)
  L('ffdeaa',cx+j*4,26,cx+j*10,ear+1)
  O(ink,cx-8,8,cx+7,24);O('714543',cx-7,9,cx+6,23)
  O('a76850',cx-6,10,cx+5,20);O('392939',cx-5,12,cx+4,21)
  L('d69262',cx-j*5,17,cx-j*3,21,cx+j*2,22,cx+j*4,19,w=2)
  L('8e594e',cx+j*4,18,cx+j*2,15,cx,15,cx-j,18,w=2)
  for q in [-1,0,1]:
   L('563743',cx+q*4,9+abs(q),cx+q*3,13+abs(q))
   L('e9ae7a',cx+q*4+1,10+abs(q),cx+q*3+1,12+abs(q))
  L('ffe2a4',cx-5,14,cx-4,12,cx-2,11)
 # Face-framing locks, crown highlights and enamel flower.
 P(hair,29,22,43,13,58,19,64,33,57,28,58,31,49,26,44,31,42,27,36,34,37,41,30,49,32,38,26,43)
 P(mid,28,24,35,14,46,11,56,15,63,30,54,24,56,29,47,24,44,29,43,24,35,32,35,41,31,46,31,36,27,39)
 P('d2815e',31,22,37,15,45,12,53,15,59,24,49,18,51,23,43,18,36,24,38,20)
 L('ffca8f',34,19,40,15,44,15);L(light,40,21,33,31,32,40)
 L('f8aa72',47,15,52,17,54,20);L('e59764',39,26,41,22)
 L(hair,44,13,42,8,47,6,51,8,w=2)
 L(light,43,9,47,7,50,8)
 for ox,oy in [(0,-2),(2,0),(-2,0),(0,2)]:O(silk,29+ox,25+oy,31+ox,27+oy)
 B('ff9353',30,26,31,27)
 if row<4:
  prev=joints(row,max(0,i-1))
  lean=round((lean+prev[3])*.5)
  y=round((y+prev[4])*.5)
 body.alpha_composite(a,(lean,y))
 return outline(body)

def outline(body):
 mask=body.getchannel('A').filter(ImageFilter.MaxFilter(3))
 out=Image.new('RGBA',body.size,'#20192b');out.putalpha(mask);out.alpha_composite(body)
 return out
def atlas():
 # Rows 6/7 hold stance and stride independently of the six upper-body clips.
 out=Image.new('RGBA',(1536,1056))
 for row in [*range(6),8,9]:
  for i in range(16):out.paste(pose(row,i,"body"),(i*96,row*96))
 for i in range(16):
  out.paste(pose(4,0,"legs"),(i*96,576))
  out.paste(pose(5,i,"legs"),(i*96,672))
  out.paste(pose(8,i,"legs"),(i*96,960))
 return out
if __name__=='__main__':pose(4,0).resize((384,384),0).save('/tmp/sheep.png')
