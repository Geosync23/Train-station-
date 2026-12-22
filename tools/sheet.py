import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);I=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in I);h=max(i.height for i in I);r=-(-len(I)//c)
S=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(I):S.paste(i,(k%c*w,k//c*h))
S.thumbnail((2000,2000));S.save(o)
