from PIL import Image,ImageDraw
import random,math,base64,io
random.seed(51)
ri=random.randint
def new(w,h):
 global im,d
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
def b(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def q(c,*a):d.polygon(a,'#'+c)
def l(c,*a):d.line(a,'#'+c)
def o(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def edge():
 global im
 from PIL import ImageFilter
 a=im.getchannel('A').filter(ImageFilter.MaxFilter(3));u=Image.new('RGBA',im.size,'#101421');u.putalpha(a);u.alpha_composite(im);im=u
K='181828';M='353043';D='695055';G='f8b753';Y='fff1a0';W='fff4d9';S='ba9984';F='ffcd93';R='ec3825'
# The head is an immutable sprite in local coordinates for each facing.
heads={}
for view in ('front','quarter','side','away','back'):
 new(44,40)
 back=view in ('away','back')
 o(21,21,14,13,K)
 q(K,9,17,4,22,9,24,3,29,13,29,9,34,19,31,24,36,31,31,39,32,34,24,39,20,31,16)
 if not back:
  q('bd694a',10,19,32,15,35,27,29,33,22,34,13,29)
  q('f0a967',12,20,33,16,35,27,29,32,23,33,15,28)
  q('ffdb9c',15,20,32,18,34,27,29,32,23,32,17,28)
  tx={'front':0,'quarter':3,'side':6}[view]
  for x in ([29] if view=='side' else [17+tx,27+tx]):
   b(x-2,23,5,5,'fff4d7');b(x-1,23,4,5,'52242a');b(x,25,3,3,'d07021');b(x,27,2,1,Y)
   b(x-3,22,6,2,K);b(x,23,1,1,W)
   l('703034',x-3,19 if x<24 else 20,x+2,20 if x<24 else 19)
  b(20+tx,30,4,1,'ac5a45');b(23+tx,28,1,1,'dc8853')
  if view=='side':
   q(K,8,18,23,15,25,23,21,32,17,29,12,33)
   q('fab66d',17,25,21,26,21,29,18,28)
   b(18,29,2,3,G)
  else:
   q(K,9,17,15+tx,14,13+tx,29,10,25)
   b(12,28,2,3,G)
 else:
  q(M,10,13,28,10,34,23,30,30,26,26,23,32,18,27,12,30)
  for x in range(12,31,5):l('56404a',x,19,x+3,23,x+1,27)
  if view=='away':q('f5ba80',32,23,36,26,31,31)
 q(K,8,22,3,15,10,16,7,10,15,11,15,6,19,9,25,4,25,8,34,7,31,10,38,13,34,15,39,21,31,17,32,21,26,16,23,23,21,17,14,23,15,18)
 q('393142',8,16,16,14,15,11,21,12,25,8,23,13,32,11,26,15,23,20,22,15,15,20,17,16,10,20)
 l('92634c',10,17,16,15,19,15);l('66505a',19,12,22,11,24,9);l('866250',26,14,30,13,33,14)
 for j in [-1,1]:
  x=22+j*11
  q('824423',x,15,x+j*5,9,x+j*5,1,x+j*9,7,x+j*8,12,x+j*3,17)
  q('d88e3f',x+1,14,x+j*6,8,x+j*5,1,x+j*8,8,x+j*6,12,x+j*3,15)
  l('ffe6a1',x,14,x+j*5,9,x+j*5,2);l('a14b23',x+j*4,11,x+j*7,12)
  b(x-1,14,3,2,G);b(x,14,1,1,Y)
 heads[view]=im
atlas=Image.new('RGBA',(768,1440))
for index in range(14):
 row=[0,1,2,3,4,5,6,7,1,3,10,11,12,13][index]
 for i in range(8):
  new(96,96)
  step=[0,2,3,2,0,-2,-3,-2][i];a=0 if row==0 else step
  if row<5:
   view={0:'quarter',1:'quarter',2:'side',3:'away',4:'quarter',8:'front',9:'back'}[index]
   back=view in ('back','away')
   reach=[0,5,15,16,10,5,2,0][i] if row==4 else 0
   stride=step if row not in (0,4) else 0
   rise=abs(stride)//2 if row else int(i>3)
   x=48+reach//4;y=59-rise
   for j in (-1,1):
    foot=48+j*(7+stride*2);v=91-max(0,j*stride*2)
    knee=48+j*7+stride
    q('a28472',48+j*5,70,knee+5,77,foot+5,v-5,foot-5,v-5,knee-5,77)
    q('e1c9a4',48+j*5,69,knee+4,77,foot+3,v-5,foot-4,v-5,knee-4,78)
    q(W,48+j*6,71,knee+4,77,knee-1,80,foot+3,v-6,foot-1,v-6,knee-2,78)
    l('b78c6d',knee-3,78,knee+1,80,knee+3,79)
    b(foot-4,v-6,8,5,M);b(foot-4,v-6,8,1,G);b(foot-4,v-3,11,4,K);b(foot+2,v-3,4,2,D);b(foot-3,v,10,1,'dcac6e')
   q(K,x-10,y,x+8,y,62,83,54,79,50,74,38,82,22,84,35,72)
   q('413746',x-9,y+3,40,75,27,82,36,73)
   l('c88840',26,82,39,78,45,69);l(G,54,70,57,78,61,81)
   q('d7a16f',x-6,y,x+6,y,53,72,42,72)
   q(W,x-5,y,x+5,y,51,71,45,71)
   l('86604c',x+6,y+1,44,69);l(G,x+8,y+1,46,70)
   if back:
    b(x-7,y,15,13,M);l(G,x,y+2,x+4,y+6,x,y+10,x-4,y+6,x,y+2)
   b(39,69,18,4,'8d1e27');b(40,69,16,2,'f53b20')
   q('a11c26',46,69,29,72,19,67+step,5,70+step,18,71+step,30,77,46,73)
   l('ff6541',44,70,29,73,19,68+step,8,70+step)
   l('f74124',42,72,26,79,15,79+step)
   b(49,69,5,4,G);b(50,70,3,2,K);b(51,70,1,1,Y)
   for j in [-1,1]:
    sx=x+j*9;u=x+j*13+(reach if j==1 else reach//2)-j*stride
    v=y+(2 if j==1 else 6)+j*stride
    elbow=(sx+u)//2+j*3;h=y+10-reach//2
    for w,col in [(9,K),(6,'453a46'),(3,'806050')]:
     d.line([(sx,y),(elbow,h),(u,v)],'#'+col,w)
    l('e5a94f',sx-2,y,elbow-2,h,u-3,v+2)
    o(sx,y+1,4,3,K);l('b88749',sx-3,y+1,sx,y-2,sx+3,y+1)
    b(u-4,v-3,8,8,K);b(u-3,v-3,6,5,'bd764a');b(u-3,v-3,6,3,'ffcb82')
    for n in range(3):b(u-3+2*n,v-3,1,2,W)
    b(u-4,v,3,2,'ecaa71');b(u-3,v+3,6,1,G);b(u,v+3,1,1,Y)
   im.alpha_composite(heads[view],(x-22,y-34))
  elif row in (5,7):
   boss=row==7
   y=(53 if boss else 67)-abs(step);A='36404b';C='9aa6aa';H='e7dbbc'
   if boss:
    for t in range(9):
     v=y-25+t*5
     q(C if t%2==0 else '5d7079',62,y-14,40,v,20,v+step,2,v-12,8,v+3,21,v+8,43,v+12,56,y+15)
     l(H,7,v-5,22,v+3,34,v+3,50,v+8)
   else:
    q(K,35,y+4,14,y+1,6,y-11+step,10,y+4,27,y+11)
    b(25,y-13,18,20,K);b(27,y-10,12,8,A);q(R,30,y-9,38,y-10,37,y-3)
   for j in range(4):
    x=30+j//2*28+j%2*6;u=x+step*(3 if j in (1,2) else -3);v=90-max(0,(u-x)//2)
    q(K,x-7,y+7,x+6,y+7,x+4,y+14,u,v-5,u+6,v,u-5,v,x-7,y+14)
    l(A,x+1,y+10,u-2,v-3,u+2,v-2);b(u+3,v-1,3,2,H)
   q('394b47',20,y+11,24,y,49,y-6,68,y-9,68,y+11,55,y+18,51,y+14,38,y+12,26,y+16)
   for t in range(5):
    x=29+t*6;q('54746a',x,y,x+6,y-3,x+9,y+11,x+2,y+7)
   q(K,42,y+10,56,y-3,45,y-19,66,y-9,70,y-19,77,y-2,80,y+4,91,y+9,85,y+18,74,y+20,59,y+13,49,y+18)
   q(A,45,y-1,60,y-5,69,y+3,58,y+2,50,y+8)
   l('afbab4',24,y,40,y-3,51,y-4);q(C,48,y-6,56,y-5,63,y,55,y-2);q(Y,67,y+1,78,y+5,73,y+6)
   l('677179',77,y+7,87,y+10,90,y+9)
   for t in range(5):q(W,69+t*4,y+9+t,72+t*4,y+10+t,72+t*4,y+13+t)
   if boss:
    for n in range(3):
     l(Y,71,y+3+n,55,y-10+n,52,y-22+n,34,y-27+n,20,y-40+n)
    l(G,42,y-24,32,y-22,24,y-27)
  elif row==6:
   y=47-abs(step)
   for j in [-1,1]:
    x=47+j*(8+step*2);v=90-max(0,j*step*2)
    q(K,39,66,56,66,x+4,v,x-5,v,x-4,77);b(x-4,v-4,10,4,M);l('638080',x-3,74,x-3,v-6)
   q('24786d',25,58,46,52,58,56,55,73,44,69,19,79,29,65,15,65)
   l('7bb887',19,78,36,62,48,62)
   q('ba9172',33,y-12,56,y-17,68,y+3,61,y+11,41,y+10)
   for x in [32,48]:
    o(x,y-15,8,12,'87665c');o(x+1,y-14,5,9,'efaa8f')
   q('246859',28,y-8,52,y-15,63,y-13,44,y-4,39,y+9,27,y+5)
   l(W,48,y-9,59,y-13,64,y-9);b(58,y,5,3,K);b(64,y+4,5,4,W)
   q('348e84',35,y+5,61,y+11,59,y+16,32,y+10)
   l(K,32,60,80,79);q('93a2aa',57,68,84,81,61,76);b(45,61,8,6,D);b(54,67,6,6,K)
   l('93d6bc',28,y-7,37,y-6,50,y-14);l('164e4f',29,59,44,65,25,70)
   for t in range(3):
    l('73c3ad',36+t*5,y+7+t,39+t*5,y+11+t)
    b(43+t*3,65,2,2,G)
   l(W,59,69,83,81);l('473440',55,y-3,62,y);b(60,y,1,2,Y)
   l('edded2',26,y-19,28,y-27,33,y-28);l('805b4e',63,y+6,67,y+6)
   b(45,66,5,4,'553936');b(46,67,3,2,G)
  elif row==12:
   y=57-abs(step)
   for j in [-1,1]:
    x=43+j*(13+step*2);v=90-max(0,j*step*2)
    q('644654',39,y+8,x-4,v,x+9,v,x+2,v-5,49,y+5);b(x,v-2,8,2,'f7b6ab')
   o(38,y+7,24,20,'574955');o(40,y+3,21,18,'91858b')
   q('b9abab',21,y+1,33,y-11,48,y-8,59,y+6,43,y+18)
   for t in range(3):
    x=14+t*8;v=y-t*4;o(x,v,7,11,'79172a');o(x,v-3,5,8,'e72a33');b(x-2,v-8,2,4,'ffa675');b(x-6,v,13,3,K)
   o(57,y-10,23,18,'b0a5a0');q('dac7b8',46,y-16,68,y-23,84,y-5,70,y+4,54,y+3)
   o(41,y-23,12,14,'d3c1b9');o(39,y-22,9,10,'e18c94');o(37,y-20,5,7,'ffb5af')
   q(K,38,y-38,57,y-26,68,y-26,51,y-39,74,y-27,78,y-20,58,y-23)
   l(W,48,y-34,60,y-27,71,y-25)
   q(K,56,y-16,73,y-11,68,y-4,60,y-7);b(64,y-10,5,3,R);b(66,y-10,2,1,W)
   b(80,y-6,5,4,K);l('f0d6c8',73,y-1,89,y-4,76,y-1,88,y+4)
   q('b21b27',25,y-9,57,y+2,65,y+7,40,y+3,23,y+12,26,y+4,16,y+3)
   l('fa6145',25,y-9,60,y+4);o(56,y+12,8,5,'6e5355');b(60,y+10,6,6,R)
  else:
   y=58-abs(step)
   for t in range(4):
    x=[21,32,54,66][t];u=x+step*(2 if t in (1,2) else -2);v=90-max(0,u-x)
    q('39313b',x-6,y,x+8,y,x+4,y+15,u+4,v,u-6,v,u-3,v-6,x-8,y+12)
    l('746059',x-3,y+12,u-2,v-5,u+3,v-5);b(u-5,v-2,10,3,K)
   o(42,y,34,20,'504048')
   if row==10:
    o(39,y-4,31,18,'979482')
    for t in range(8):
     x=9+t*6;q('bdb9a4',x,y-6,x+10,y-11,x+3,y+8,x+1,y+3,x-4,y+5)
    o(39,y-17,28,12,'a63e20')
    for t in range(16):
     x=13+t*3;v=y-17+(t*11%9);q('e4662f',x,v-7,x+9,v-6,x,v+9,x-3,v+1)
    for x,v in [(20,y-16),(37,y-24),(51,y-13)]:
     for u,w in [(3,0),(-3,0),(0,3),(0,-3)]:o(x+u,v+w,2,2,W)
     b(x-1,v-1,3,3,G)
    q('938979',51,y-6,73,y-18,86,y-2,79,y+9,63,y+6,59,y+11)
    for x in [57,72]:
     q('514443',x,y-8,x+9,y-22,x+6,y-35,x+15,y-23,x+13,y-11,x+4,y-4)
     l('ddd5af',x+6,y-34,x+12,y-22,x+8,y-13,x+3,y-11)
    l(K,71,y-2,78,y-5);b(82,y+1,4,3,K)
   elif row==11:
    for t in range(7):
     x=10+t*7;q('382f40',x,y+2,x-9,y-13,x+9,y-23,x+20,y-16,x+11,y+5)
     l('83524b',x-6,y-13,x+10,y-21,x+17,y-15)
    q('272735',31,y-4,47,y-24,69,y-19,89,y+1,81,y+11,50,y+8)
    q(G,34,y-30,45,y-28,50,y-41,56,y-29,67,y-27,70,y-37,76,y-15,55,y-22)
    l(Y,38,y-29,46,y-26,50,y-38);b(69,y-8,6,2,'ff7043')
    for x in [51,67,79]:
     h=42 if x==67 else 25
     q('b9a391',x-8,y+9,x+2,y-4,x+7,y-h,x+11,y-6,x+7,y+6,x-2,y+13)
     q(W,x-5,y+8,x+4,y-4,x+7,y-h,x+7,y-4,x+2,y+6)
   else:
    for t in range(5):
     x=6+t*13;v=y-15-(t%3)*6
     q('292b36',x,v+18,x+4,v-10,x+14,v-18,x+22,v+4,x+12,y+14)
     q('635e62',x+2,v+5,x+5,v-10,x+13,v-16,x+17,v+1,x+9,v+13)
     q('bab0a9',x+5,v-10,x+13,v-16,x+16,v-7,x+11,v-4)
     l('de4c27',x+3,v+9,x+9,v+13,x+14,y+10)
    q('494958',54,y-8,72,y-18,89,y+4,79,y+13,66,y+9)
    q('aaa09a',64,y-11,77,y-12,87,y+2,80,y-2)
    l('ff8d3e',68,y,76,y-4);l(K,69,y+7,84,y+5)
  if row in (5,7):
   for t in range(7):
    x=23+t*6;v=y+2-t%3
    q('284046',x,v,x+8,v+4,x+10,v+15,x+3,v+9,x-2,v+12)
    l('76907b',x,v,x+5,v+4,x+7,v+9)
   for t in range(4):
    l('78838e',52+t*3,y+3,57+t*3,y+6,52+t*3,y+11)
   l('b4b9ac',70,y-16,74,y-3,81,y+4,88,y+7);b(74,y+3,3,2,Y)
   if boss:
    for t in range(7):
     v=y-33+t*5
     l('e1e5db',5,v,15,v+9,30,v+12,42,v+7,51,v+10)
     l('526171',8,v+4,16,v+12,32,v+15,44,v+11)
    l(G,17,y-39,26,y-29,44,y-24,49,y-16,59,y-7,68,y-3)
   else:
    b(26,y-13,16,2,'737a83');b(30,y-10,7,2,'ff7562')
    l('e6c389',27,y-10,27,y-3,39,y+6,55,y+7)
    b(34,y-2,5,4,K);b(35,y-1,3,2,R)
  edge();atlas.alpha_composite(im,(96*i,96*index))
for i in range(3):
 new(48,48)
 if i==0:
  o(31,24,13,14,K);d.ellipse((22,14,40,34),fill=(0,0,0,0))
  q('284651',4,11,18,16,13,24);o(21,38,15,5,'232334')
  q('0e4770',8,37,13,12,29,12,35,37)
  q('1078ae',9,35,14,12,26,12,31,35,20,39)
  q('52c4ed',11,32,16,14,19,14,16,32)
  l(W,17,16,13,28,15,31);l('89e6f9',9,36,18,39,29,38)
  o(21,12,10,3,'759198');o(21,11,9,2,W);b(19,6,5,5,K);b(20,6,3,1,W)
 elif i==1:
  b(5,11,38,26,'6e9b38');b(6,12,36,23,'afcb45');b(7,13,34,4,'e4f085')
  for t in range(6):b(8+t*3,14,2,2,'849a21')
  for t in range(8):
   x=32+int(6*math.cos(t*.785));y=25+int(6*math.sin(t*.785));o(x,y,3,3,W)
  o(32,25,4,4,G);b(8,26,11,2,Y);b(8,30,7,1,W)
  im=im.rotate(-16)
 else:
  q('5e421c',19,4,29,4,29,15,34,23,34,43,14,43,14,23,19,15)
  q('a46c1a',21,9,26,9,29,22,30,42,17,42,17,22)
  b(18,4,12,4,'849331');b(19,4,9,1,Y);l('ffda71',22,10,22,16,17,23,17,39)
  b(14,24,21,12,'f1d698');b(15,25,18,2,'ac542e');o(24,30,5,4,'864229');l(W,22,33,26,27)
  im=im.rotate(-23)
 edge();atlas.alpha_composite(im.resize((96,96),Image.Resampling.NEAREST),(96*i,1344))
new(768,512)
from math import sin,cos,pi
for y in range(512):
 for x in range(768):
  u=x*pi/384;v=y*pi/256
  n=sin(u*2+sin(v*2))+cos(3*v+sin(u*3))+sin(4*u+3*v)*.43+cos(u*7-v*5)*.18+ri(-6,6)*.016
  im.putpixel((x,y),(*[(12,22,32),(20,36,47),(41,64,67),(97,93,68),(58,72,64),(50,67,63),(40,60,55),(33,51,47)][sum(n>k for k in [-1.44,-1.07,-.94,-.86,-.35,.39,1.2])],255))
for i in range(4700):
 x=ri(2,754);y=ri(2,507)
 if im.getpixel((x,y))[0]<22:b(x,y,ri(2,12),1,random.choice(['233643','293d47','0d1c29']))
 else:
  b(x,y,ri(1,5),ri(1,2),random.choice(['344338','4b5341','2a3b39']))
  if not i%8:l('8a8150',x,y,x+2,y-2)
for i in range(58):
 x=ri(40,720);y=ri(34,482)
 for j in range(10):
  u=x+ri(-25,25);v=y+ri(-14,14)
  for t in range(5):
   z=u+ri(-13,13);w=v-ri(3,13);q(['182e2e','29483b','456146','657346','938646'][t],u,v,z,w,(u+z)//2+2,(v+w)//2+2)
floor=im
new(128,144)
for i in range(8):
 x=ri(36,92);v=ri(103,124)
 q('121e27',x-8,v,x-13,41,x+8,22,x+13,v)
for i in range(24):
 x=ri(43,79);u=ri(2,125);v=ri(101,142)
 pts=[(x,30),(x+ri(-13,13),65),(x,97),((x+u)//2, v-13),(u,v)]
 for w,col in [(10,'101b24'),(6,'273138'),(3,'514941'),(1,'8a7452')]:d.line(pts,'#'+col,w)
for i in range(58):
 x=ri(10,118);y=ri(21,60);l('233c31',x,y,x+2,y+ri(16,56))
for i in range(220):
 x=ri(17,107);y=ri(32,65)-int(14*sin(x/40))+int(8*sin(x/9))
 o(x,y,14,8,'101f25')
 for j in range(11):
  u=x+ri(-10,10);v=y-ri(1,8);q(random.choice(['203c37','334939','445a3e','656942','937e42']),u,v,u+8,v-3,u+4,v+1)
for i in range(18):
 x=ri(26,97);y=ri(83,124);o(x,y,4,2,'ab4727');l('eaa24f',x-3,y,x+3,y-1)
tree=im
new(48,80)
q('152330',7,75,11,55,15,32,26,20,35,59,44,75)
q('50524a',13,69,19,35,26,28,26,59)
for r,col in [(19,'20282a'),(17,'95723d'),(16,'463932'),(14,'f09a38'),(13,'ffdb72'),(12,'09121b')]:o(24,26,r,r,col)
for i in range(12):
 a=i*pi/6;l('b98c44',24+17*cos(a),26+17*sin(a),24+23*cos(a),26+23*sin(a))
for i in range(4):b(23,47+i*5,2,3,'f2b65a')
lamp=im
new(480,270)
for j,c in enumerate(['373650','774257','b55550','e57650','fa995e','ffc474','ffda89']):b(0,36*j,480,40,c)
o(351,111,76,76,'ffe399');o(351,111,69,69,'fff1bd')
for j in range(90):
 x=ri(0,480);y=ri(0,150);b(x,y,ri(4,69),ri(1,3),'fcb169' if y>70 else 'b26160')
for j,c in enumerate(['b35c4c','863e42','513044','252637','10212b']):
 a=0
 for x in range(480):
  a=max(-20,min(20,a+ri(-3,3)));y=int(126+j*24+math.sin(x/32+j*3)*19+a)
  b(x,y,1,270,c)
  if ri(0,5)==0:
   h=ri(6,14+j*6);q(c,x-5,y+6,x,y-h,x+5,y+6)
 if j==1:
  for z in range(4):
   x=253;y=90+z*16;r=17+z*3;b(x-10,y,21,18,'552e3b');q('402839',x-r,y-3,x-r+6,y-2,x,y-11,x+r-6,y-2,x+r,y-3,x+r-4,y+2,x-r+4,y+2)
   for t in range(4):b(x-8+t*5,y+3,2,3,G)
  l('402839',253,68,253,87)
q('101820',210,270,288,220,271,206,323,195,418,197,480,176,480,270)
for j in range(240):
 x=ri(293,479);y=ri(197,222);b(x,y,ri(1,12),ri(1,3),random.choice(['433338','725044','28272e']))
for j in range(70):
 x=ri(284,479);y=ri(194,200);l('342629',x,y,x+ri(-5,5),y-ri(2,11))
sky=im
from PIL import ImageFont,ImageFilter,ImageEnhance
battle=Image.new('RGBA',(768,2400))
battle.alpha_composite(atlas)
for row in [0,1,2,3,4,8,9]:
 for i in range(8):
  x=i*96;y=row*96
  a=atlas.crop((x,y,x+96,y+96))
  rim=Image.new('RGBA',a.size,'#ffdb83')
  rim.putalpha(a.getchannel('A').filter(ImageFilter.MaxFilter(3)))
  rim.alpha_composite(ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(1.035)).enhance(1.06))
  battle.alpha_composite(rim,(x,y+1440))
atlas=battle
font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',20,index=2)
for i,name in enumerate(['冲盈','拂尘','我无','双击','我无觉醒','二重咏唱','点燃','火山']):
 mask=Image.new('L',(90,24))
 ImageDraw.Draw(mask).text((1,0),name,font=font,fill=255,anchor='lt',spacing=1)
 mask=mask.point(lambda p:255 if p>98 else 0)
 for j,col in enumerate(['#fff5cf','#ffcf62','#94ffe3','#ffad7b']):
  atlas.paste(col,(i*96,1920+j*24,i*96+90,1944+j*24),mask)
def data(a):
 f=io.BytesIO();a.save(f,'PNG');return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
from attacks import attacks
attack=attacks(heads)
attack.save('attacks.png')
import json
from warning_sounds import cues
bank=json.load(open('sounds.json'))
bank.update({k:base64.b64encode(v).decode() for k,v in cues().items()})
bank.update(json.load(open("fire_sounds.json")))
bank.update(json.load(open('recordings.json')))
import subprocess, pathlib
for i,n in enumerate([25,27,26,28,19,30,32]):
 clip=next(pathlib.Path('../6星干员资料/塞雷娅-中文配音/默认').glob(f'CN_{n:03d}-*.mp3'))
 raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(clip),'-ac','1','-ar','32000','-f','s16le','-'])
 bank['guard'+str(i)]=base64.b64encode(raw).decode()
# Cut after the long pause before 再去练练吧. Keep the other two takes intact.
for op,num,offset,key in [('重岳',25,2.94,'line7'),('艾雅法拉',28,0,'ram7'),('塞雷娅',21,0,'guard7')]:
 clip=next(pathlib.Path('../6星干员资料').glob(f'{op}-中文配音/默认/CN_{num:03d}-*.mp3'))
 raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(clip),'-ss',str(offset),
  '-af','dynaudnorm=f=50:g=3:p=0.85:m=2','-ac','1','-ar','32000','-f','s16le','-'])
 bank[key]=base64.b64encode(raw).decode()
s=open('main.html').read().replace('@companions',open('companions.js').read()).replace('@saria',open('saria.js').read()).replace('@caster',open('caster.js').read()).replace('@encounter',open('encounter.js').read()).replace('@hud',open('hud.js').read()).replace('@assist',open('assist.js').read()).replace('@boss',open('boss.js').read()).replace('@audio',open('audio.js').read().replace('@samples',json.dumps(bank)))
import hound,eyja
s=s.replace("@staffTips",json.dumps(eyja.anchors()))
import skill_art
skills=skill_art.atlas()
skills.save('skill-icons.png')
for i,m in enumerate([atlas,floor,tree,lamp,sky,attack,hound.atlas(),eyja.atlas(),skills]):s=s.replace('@'+str(i),data(m))
for name in ('hit-spark','small-explosion','shield-block','heal'):
 s=s.replace('@'+name,data(Image.open('pixelfx/'+name+'.png')))
s=s.replace('@waveParry',data(Image.open('wave-parry.png')))
s=s.replace('@fxLicense',open('pixelfx/LICENSE.txt').read())
open('../legacy.html','w').write(s)
atlas.save('sprites.png')
