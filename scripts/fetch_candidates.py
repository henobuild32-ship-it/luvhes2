"""Télécharge les images candidates et construit une planche contact numérotée
pour vérification visuelle (une seule image à lire)."""
import urllib.request
import os
from PIL import Image, ImageDraw

OUT = '/tmp/imgcand'
os.makedirs(OUT, exist_ok=True)

URLS = [
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/4650c2c97420.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/517d7a5906f4.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/284e097d4fb6.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/e25e74421431.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/b643a2355cc3.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/51f4bddab40a.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/47a0b2458004.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/9b1a5d596acb.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/5a551a6de596.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6416cfd156b3.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/b4e3ee74a628.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/7f9d67c7e44a.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/39fe5cf6f513.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3731abe43fed.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d08406d8baae.jpg',
    'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6da05b87e4a1.png',
]

paths = []
for i, u in enumerate(URLS):
    p = os.path.join(OUT, f'cand-{i:02d}.jpg')
    if not os.path.exists(p):
        try:
            urllib.request.urlretrieve(u, p)
        except Exception as e:
            print('FAIL', i, e)
            continue
    paths.append((i, p))

# Planche contact 4 colonnes
cols, cell_w, cell_h, label_h = 4, 320, 240, 28
rows = (len(paths) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cell_w, rows * (cell_h + label_h)), (240, 240, 240))
d = ImageDraw.Draw(sheet)
for idx, (i, p) in enumerate(paths):
    try:
        im = Image.open(p).convert('RGB')
        im.thumbnail((cell_w - 8, cell_h - 8))
        x = (idx % cols) * cell_w
        y = (idx // cols) * (cell_h + label_h)
        sheet.paste(im, (x + (cell_w - im.width) // 2, y + (cell_h - im.height) // 2))
        d.text((x + 8, y + cell_h + 6), f'#{i}', fill=(0, 0, 0))
    except Exception as e:
        print('ERR', i, e)

sheet.save('/tmp/imgcand/contact-sheet.jpg', quality=80)
print('OK', len(paths), 'images ->', '/tmp/imgcand/contact-sheet.jpg')
