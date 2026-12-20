"""Generate original, silent expedition films. Requires pillow and imageio-ffmpeg."""
from pathlib import Path
from PIL import Image, ImageDraw
import math, subprocess, imageio_ffmpeg

out = Path(__file__).resolve().parents[1] / "content" / "films"
out.mkdir(parents=True, exist_ok=True)
palettes = {
    "prologo": ((70,164,193),(181,224,206),(43,145,159),(65,133,93)),
    "recifes": ((32,95,155),(96,204,206),(26,120,157),(235,122,105)),
    "floresta": ((81,148,138),(201,224,173),(57,138,139),(43,115,74)),
    "aurora": ((46,88,154),(174,219,229),(71,151,192),(188,220,234)),
}
W,H = 480,270
for name,(top,horizon,water,land) in palettes.items():
    proc = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),"-y","-loglevel","error",
        "-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","20","-i","-",
        "-an","-c:v","libx264","-preset","fast","-crf","25","-pix_fmt","yuv420p",
        "-movflags","+faststart",str(out / (name+".mp4"))], stdin=subprocess.PIPE)
    bg = Image.new("RGB",(W,H))
    d = ImageDraw.Draw(bg)
    for y in range(H):
        t=min(1,y/160)
        c=tuple(round(a*(1-t)+b*t) for a,b in zip(top,horizon))
        d.line((0,y,W,y),fill=c)
    for frame in range(80):
        t=frame/20
        im=bg.copy(); d=ImageDraw.Draw(im)
        d.ellipse((354,24,392,62),fill=(255,222,149))
        for layer in range(3):
            pts=[(x,125+layer*9+int(14*math.sin(x*.021+layer*2+t*.16))) for x in range(-5,W+6,5)]
            color=tuple(max(0,min(255,c+22-layer*10)) for c in land)
            d.polygon(pts+[(W,190),(0,190)],fill=color)
        d.rectangle((0,160,W,H),fill=water)
        for i in range(24):
            x=(i*73+int(t*12))%W; y=165+(i*19)%100
            d.line((x,y,x+8+i%12,y),fill=tuple(min(255,c+25) for c in water),width=1)
        # Original expedition airship, moving across the landscape.
        x=70+t*65; y=91+math.sin(t*2)*3
        d.ellipse((x-31,y-11,x+31,y+11),fill=(245,186,81),outline=(91,90,69),width=2)
        d.arc((x-27,y-9,x+27,y+9),0,180,fill=(255,225,150),width=3)
        d.polygon([(x-29,y),(x-40,y-12),(x-38,y+9)],fill=(38,104,117))
        d.rounded_rectangle((x-13,y+8,x+15,y+17),radius=4,fill=(35,75,94))
        d.ellipse((x+4,y+9,x+12,y+14),fill=(123,224,224))
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    if proc.wait(): raise RuntimeError("Falha ao codificar "+name)
