import sys
from PIL import Image
f=sys.argv[1]; step=int(sys.argv[2]) if len(sys.argv)>2 else 1500
im=Image.open(f); n=0
for y in range(0,im.height,step):
    im.crop((0,y,im.width,min(im.height,y+step))).save(f"/tmp/seg_{n}.png"); n+=1
print(n, im.size)
