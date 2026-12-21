"""CDJ. Two poses with eight frames each. Facing left, origin under the withers."""
import math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
def hound(frame,cast):
 t=math.pi*frame/4
 wave=round(3*math.sin(t))
 rise=round(2*math.cos(t))
 im=Image.new('RGBA',(160,112));d=ImageDraw.Draw(im)
 ink='#100f1a';night='#212031';blue='#373849';grey='#545969';jade='#426961';gold='#ffb756';sun='#fff6ac'
 def poly(c,*p):d.polygon(list(p),fill=c)
 def line(c,*p,w=1):d.line(list(p),fill=c,width=w)
 def lock(x,y,a,b,u,v,z,h,width,pal):
  pts=[]
  for i in range(26):
   k=i/25;j=1-k
   xx=x*j**3+3*a*j*j*k+3*u*j*k*k+z*k**3
   yy=y*j**3+3*b*j*j*k+3*v*j*k*k+h*k**3
   pts.append((round(xx),round(yy),width*(1-k*k)*(.6+.5*math.sin(k*math.pi))))
  for edge,c in zip([1,.67,.18,-.2,-.4],pal):
   d.polygon([(X,round(Y+W*edge)) for X,Y,W in pts]+[(X,round(Y-W*.6)) for X,Y,W in pts[::-1]],fill=c)
 silver=['#414150','#75798a','#a1aaba','#c3cace','#fff2d8']
 smoke=[ink,night,'#303b42','#465659','#71807b']
 # Rear streaming tail and hindquarters
 lock(98,56,125,25,149,59,156,24+wave,13,smoke)
 lock(105,65,139,36,142,76,158,47-wave,8,silver)
 poly(night,64,42,105,36,129,46,136,69,124,78,101,74,81,82,68,75)
 def leg(x,y,dx,near,back=False):
  c=blue if near else night
  foot=x+dx;lift=0 if cast else max(0,(-1 if near else 1)*wave)
  knee=x+(11 if back else -4)
  poly(ink,x-12,y,x+13,y-2,knee+7,80,foot+6,97-lift,foot+5,103-lift,foot-15,103-lift,foot-11,96-lift,foot-5,94-lift,knee-7,84,x-12,y+12)
  poly(c,x-10,y,x+10,y,knee+5,80,foot+4,97-lift,foot-5,96-lift,knee-6,83,x-10,y+11)
  if near:
   poly(grey,x-8,y+3,knee+4,77,knee-2,83,foot,95-lift,knee-6,82)
   line('#93a19b',x-10,y+4,knee-6,81,foot-5,94-lift)
   poly(jade,x+8,y+2,knee+6,78,knee+1,75,knee+2,83,knee-5,75)
   line(gold,knee-6,83,knee+1,87,knee-1,88,foot+2,94-lift)
   line('#e6c48f',knee-6,80,knee-2,84,knee+2,82)
   line('#787d87',knee+5,82,foot+4,94-lift)
  for i in range(3):
   X=foot-13+i*6;Y=101-lift
   poly(c,X-1,Y,X+3,Y-5,X+7,Y-5,X+6,Y)
   poly('#efdfbd' if near else grey,X-3,Y+2,X+1,Y-2,X+3,Y-2,X+1,Y+1)
 leg(100,63,-9,False,True);leg(52,61,-26 if cast else -21+wave,False)
 leg(118,57,18 if cast else 13-wave,True,True)
 poly(night,27,44,56,26,97,38,94,69,68,88,47,79,36,86)
 poly(jade,34,58,77,47,86,63,72,74,68,83,60,75,45,79)
 leg(68,56,-12 if cast else -5-wave,True)
 # Wind-blown silver mantle
 for i in range(6,-1,-1):
  y=23+i*5+rise
  lock(36+i*2,y+12,64,y-42+i*5,117-i*4,y+21,150-i*3,y-17+wave*(-1)**i,13,silver if i<5 else smoke)
 lock(41,33,81,-18,95,36,133,9+wave,8,silver)
 for i in range(4):
  lock(49,42+i*7,82,31+i*6,84,77+i*3,122-i*7,51+i*6+wave,11-i,smoke)
 # Dark ruff
 lock(31,40,63,8,71,45,95,17+wave,14,smoke)
 lock(33,46,60,33,72,63,100,39+wave,10,smoke)
 lock(29,54,62,48,59,76,86,63+wave,10,smoke)
 # Crown, ears, muzzle and jaws
 head=Image.new('RGBA',im.size);d=ImageDraw.Draw(head)
 poly(ink,16,43,12,18,28,33,41,29,61,13,57,34,65,32,57,53,67,61,47,61,50,73,32,69,17,63)
 poly(blue,15,25,24,38,18,41)
 poly(grey,36,39,56,20,48,38,42,44)
 poly(night,38,41,53,26,48,40,56,36,43,51)
 line('#c6b99a',16,40,12,18,25,32)
 line('#928f8f',35,31,60,13,55,31)
 line('#bb9471',39,36,54,23,48,35)
 poly(ink,13,45,27,31,46,40,41,60,28,69,12,78,4,73,5,66,13,56)
 poly(blue,14,47,26,34,22,46,30,44,22,53,15,58)
 poly(grey,15,49,19,43,17,54,12,63,7,67)
 poly('#96a39f',15,50,18,46,14,56)
 poly(blue,23,56,41,48,34,55,46,53,32,62,45,64,30,66)
 poly('#596664',31,54,39,51,31,57,37,56,27,61)
 line('#73817a',33,56,45,53,42,57,47,58)
 line('#d5caaa',15,49,20,42,19,47)
 line('#ba8046',12,60,15,56,14,52)
 jaw=9 if cast else 3
 poly(ink,7,73,31,61,36,67,19,78+jaw,9,78+jaw)
 poly('#752739',11,74,31,62,26,71,14,76+jaw)
 line(grey,10,77+jaw,18,77+jaw,33,66,w=2)
 for i in range(6):
  x=10+i*4;y=72-i*2
  poly('#ffefcf',x,y,x+3,y-1,x+2,y+(6 if i==1 else 3))
  y+=5+round(jaw*(1-i/6))
  poly('#e0d8c6',x+2,y,x+3,y-4,x+5,y-2)
 poly('#40485a',7,66,16,57,26,60,11,71,6,70)
 poly(ink,4,66,11,66,10,71,6,73,3,70)
 line('#adada3',5,66,9,66)
 poly(ink,16,53,23,49,36,46,26,56,18,58)
 poly(gold,17,54,31,48,25,55,19,56)
 line(sun,19,54,28,51,w=2)
 line(gold,27,51,40,45,46,46,55,39,62,39,76,23+wave,w=3)
 line(sun,25,52,40,45,46,46,55,39,62,39,76,23+wave)
 line(gold,49,43,57,44,67,41)
 for a,b in [(31,48),(43,44),(57,38),(64,34)]:
  line(sun,a,b,a+3,b-2)
 if cast:head=head.rotate(-15,center=(42,56),resample=Image.Resampling.NEAREST)
 im.alpha_composite(head,(4 if cast else 0,-4 if cast else rise))
 mask=im.getchannel('A').filter(ImageFilter.MaxFilter(3))
 outline=Image.new('RGBA',im.size,ink);outline.putalpha(mask);outline.alpha_composite(im)
 return outline
def atlas():
 a=Image.new('RGBA',(1280,224))
 for i in range(16):a.paste(hound(i%8,i//8),(i%8*160,i//8*112))
 return a
if __name__=='__main__':atlas().crop((0,0,160,224)).resize((480,672),0).save('/tmp/wolf.png')
