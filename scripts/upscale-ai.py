"""
AI 4x upscale (Real-ESRGAN x4plus) for small source images. Not part of the site build.

One-off setup (CPU is fine; ~90 s for a 735x490 image):
  python3 -m venv /tmp/sr && /tmp/sr/bin/pip install --index-url https://download.pytorch.org/whl/cpu torch torchvision
  /tmp/sr/bin/pip install spandrel numpy pillow
  curl -L -o RealESRGAN_x4plus.pth https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
  # sha256 4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1

Run:   /tmp/sr/bin/python scripts/upscale-ai.py in.jpg out_x4.png RealESRGAN_x4plus.pth
Then resize the PNG to the delivery width (e.g. 3840) with sharp / Lanczos and save as a q90 JPEG.
Note: a generative upscaler invents plausible texture. Fine for atmospheric imagery; do not use it
to "enhance" photographs of completed work you present as documentary.
"""
import sys, time, numpy as np, torch
from PIL import Image
from spandrel import ModelLoader
src, dst, weights = sys.argv[1], sys.argv[2], sys.argv[3]
torch.set_num_threads(12)
m = ModelLoader().load_from_file(weights).eval()
img = np.asarray(Image.open(src).convert("RGB"), dtype=np.float32) / 255.0
H, W, _ = img.shape
S, T, P = 4, 160, 16   # scale, tile, overlap padding
out = np.zeros((H*S, W*S, 3), dtype=np.float32)
t0 = time.time(); n = 0
ys = list(range(0, H, T)); xs = list(range(0, W, T))
with torch.inference_mode():
    for y in ys:
        for x in xs:
            y0, x0 = max(y-P, 0), max(x-P, 0)
            y1, x1 = min(y+T+P, H), min(x+T+P, W)
            tile = torch.from_numpy(img[y0:y1, x0:x1]).permute(2,0,1).unsqueeze(0)
            res = m(tile).squeeze(0).permute(1,2,0).clamp(0,1).numpy()
            cy0, cx0 = (y-y0)*S, (x-x0)*S
            ch, cw = (min(y+T, H)-y)*S, (min(x+T, W)-x)*S
            out[y*S:y*S+ch, x*S:x*S+cw] = res[cy0:cy0+ch, cx0:cx0+cw]
            n += 1
            print(f"{n}/{len(ys)*len(xs)} {time.time()-t0:.0f}s", flush=True)
Image.fromarray((out*255+0.5).astype(np.uint8)).save(dst)
print("saved", dst, out.shape)
