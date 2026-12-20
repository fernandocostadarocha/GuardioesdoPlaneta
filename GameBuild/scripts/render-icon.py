from pathlib import Path
from PIL import Image,ImageDraw
im=Image.new("RGBA",(512,512),(17,58,69,255))
d=ImageDraw.Draw(im)
d.rounded_rectangle((24,24,488,488),radius=110,fill=(28,92,104),outline=(117,224,197),width=8)
d.ellipse((89,150,424,281),fill=(245,185,81),outline=(255,222,144),width=8)
d.polygon([(101,216),(60,161),(68,259)],fill=(110,218,197))
d.rounded_rectangle((198,266,342,337),radius=22,fill=(32,70,88),outline=(110,218,197),width=5)
d.ellipse((287,278,323,311),fill=(113,221,219))
d.arc((114,158,405,272),190,345,fill=(255,224,151),width=8)
im.save(Path(__file__).resolve().parents[1]/"content"/"icon.png",optimize=True)
