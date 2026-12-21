from PIL import Image, ImageDraw,ImageFilter
from math import sin,cos,pi
def pose(row,i):
 a=Image.new('RGBA',(96,96));d=ImageDraw.Draw(a)
 def P(c,*xy):d.polygon(xy,'#'+c)
 def L(c,*xy,w=1):d.line(xy,'#'+c,width=w)
 def B(c,*xy):d.rectangle(xy,'#'+c)
 def O(c,*xy):d.ellipse(xy,'#'+c)
 ink='251d32';hair='784235';light='d38b68';mid='aa6249';red='c43139';silk='fff4df';sh='c9bac0';skin='ffd5ad';gold='ffbb68'
 t=i*pi/8;u=round(3*sin(t));z=sin(pi*min(i,14)/14)**2
 leg=round(5*sin(t)) if row==5 else 0
 y=round(1.4*cos(t*2)) if row==5 else round(-z*[2,5,3,7,1,0][row])
 x=44
 # hair and wind ribbons
 P(hair,30,25,58,30,61,47,66,54,61,53,65,62,38,66,20,62,24,53,16,56,24,41,20,43)
 for j in range(3):
  h=35+j*8
  P(mid,38,h,26,h-3,17,h+u,9,h+u-4,15,h+5+u,23,h+5,14,h+9,28,h+6,35,h+1)
  L(light,29,h-2,18,h+1+u,13,h+u)
 for j in [-1,1]:
  b=44+j*6+leg*j
  L(skin,44+j*5,62,b,75,w=6)
  L(ink,b,73,b+j,84,w=6);B(ink,b-2,83,b+6,87)
  L('746274',b-1,74,b,81,w=2);L(red,b-2,74,b+2,74);L(gold,b-2,85,b+4,85)
 P('5f526f',32,42,54,41,56,53,66,66+y,52,70+y,28,68+y,23,65+y,35,53)
 P('978497',44,48,53,52,59,64+y,47,61+y)
 for j in range(6):O('342a42',24+j*6,61+y,33+j*6,69+y)
 L('b99d99',27,60+y,45,63+y,60,60+y)
 P(sh,31,42,39,45,32,61,20,70+u,9,76+u,18,64+u)
 P(silk,32,44,30,57,17,69+u,9,76+u,19,61+u)
 P(red,48,45,26,48,12,54+u,4,51+u,13,58+u,31,52,45,51)
 P('ff7260',49,47,27,49,12,55+u,25,49)
 B(ink,34,53+y,54,55+y);B(gold,44,53+y,48,55+y)
 # wide sleeves and articulated staff
 hx=69+round(z*[5,2,6,8,0,0][row]);hy=54+y-round(z*[3,5,0,4,0,0][row])
 dx=round(z*[9,0,10,-4,0,0][row])+4
 tx=hx+dx;ty=hy-33+round(dx*dx/70)
 L(ink,hx-dx,hy+32,hx,hy,tx,ty,w=4);L('a26655',hx-dx,hy+32,hx,hy,tx,ty)
 for side in [-1,1]:
  ex,ey=(hx,hy) if side==1 else (25,57+y-round(z*8))
  L(sh,44+side*8,45+y,ex,ey,w=12);L(silk,44+side*8,43+y,ex,ey-2,w=9)
  L(red,ex-3,ey-5,ex+2,ey+4,w=4);O(skin,ex-2,ey-2,ex+3,ey+2)
 for j in [-1,1]:
  L(ink,tx,ty+9,tx+6*j,ty+2,tx+j*5,ty-6,w=3)
  L(gold,tx,ty+7,tx+5*j,ty+1,tx+5*j,ty-4)
 P(red,tx-4,ty,tx,ty-10,tx+4,ty,tx,ty+6)
 P('ff805b',tx-2,ty,tx,ty-7,tx+2,ty,tx,ty+4)
 L(silk,tx,ty-4,tx,ty)
 # fixed facial sprite, curled segmented horns
 body=a;a=Image.new('RGBA',a.size);d=ImageDraw.Draw(a)
 O(hair,25,12,62,45);O(mid,27,12,61,42)
 O('efad8e',32,18,61,45);O(skin,33,22,61,44)
 for j in [42,55]:
  B('633238',j-2,32,j+2,38);B('bd5457',j-1,34,j+1,38)
  L(ink,j-4,32,j+2,32,w=2);B(silk,j-1,33,j,34);B('ffbb7b',j,37,j+1,38)
  L('f29788',j-4,39,j-1,39)
 L('ac5a58',48,41,50,41)
 for j in [-1,1]:
  cx=44+j*17
  P(hair,cx,23,cx+j*12,26,cx+j*8,31,cx,32)
  L('eba685',cx,27,cx+j*8,27,cx+j*5,30,w=2)
  O(ink,cx-7,9,cx+7,24);O('594044',cx-6,10,cx+6,22)
  O('392931',cx-3,14,cx+4,21);O(mid,cx-1,17,cx+2,20)
  for q in [-1,0,1]:L('bb8c70',cx+q*4,11+abs(q),cx+q*3,14+abs(q))
  L('ffe4b8',cx-5,14,cx-4,12,cx-1,11)
 P(mid,31,24,35,14,46,11,56,15,63,30,54,25,56,30,47,25,44,30,43,25,36,33,35,42,30,49,31,37,27,40)
 P(light,34,19,43,13,52,15,57,23,49,18,50,22,42,19,36,23)
 L('ffcb98',35,19,40,16,44,16);L(light,40,21,33,31,32,40)
 L(hair,44,13,42,8,47,6,51,8,w=2)
 B(silk,29,26,34,27);B(silk,31,24,32,29)
 body.alpha_composite(a,(0,y));mask=body.getchannel('A').filter(ImageFilter.MaxFilter(3))
 out=Image.new('RGBA',body.size,'#20192b');out.putalpha(mask);out.alpha_composite(body)
 return out
def atlas():
 out=Image.new('RGBA',(1536,576))
 for row in range(6):
  for i in range(16):out.paste(pose(row,i),(i*96,row*96))
 return out
if __name__=='__main__':pose(4,0).resize((384,384),0).save('/tmp/sheep.png')
