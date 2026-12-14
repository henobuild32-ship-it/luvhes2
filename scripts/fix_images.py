"""Corrige la sélection : remplace fb-4 (bannière école visible), fb-7 et fb-8
par les images prévues, puis permute les médias des posts repas/communauté."""
import urllib.request, os
from PIL import Image

DEST = '/home/z/my-project/public/images/accueil'

FIX = {
    'fb-4.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/47a0b2458004.jpg',  # écoliers vert
    'fb-7.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/7f9d67c7e44a.jpg',  # eau au village
    'fb-8.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6da05b87e4a1.png',  # pépinière
}
for name, url in FIX.items():
    p = os.path.join(DEST, name)
    urllib.request.urlretrieve(url, p)
    im = Image.open(p).convert('RGB')
    if im.width > 1400:
        im.thumbnail((1400, 10000))
        im.save(p, quality=82)
    print(name, Image.open(p).size)
