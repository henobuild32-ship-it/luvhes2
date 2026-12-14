"""Télécharge les 8 visuels sélectionnés vers public/images/accueil/."""
import urllib.request, os

DEST = '/home/z/my-project/public/images/accueil'
os.makedirs(DEST, exist_ok=True)

PICKS = {
    'fb-1.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/284e097d4fb6.jpg',  # enfants souriants
    'fb-2.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/51f4bddab40a.jpg',  # repas communautaire
    'fb-3.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/b643a2355cc3.jpg',  # groupe communauté
    'fb-4.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/e25e74421431.jpg',  # écoliers
    'fb-5.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/5a551a6de596.jpg',  # femmes + vivres
    'fb-6.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/39fe5cf6f513.jpg',  # femmes aux champs
    'fb-7.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/6416cfd156b3.jpg',  # eau / jerrican
    'fb-8.jpg': 'https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/d08406d8baae.jpg',  # pépinière
}

from PIL import Image
for name, url in PICKS.items():
    p = os.path.join(DEST, name)
    urllib.request.urlretrieve(url, p)
    im = Image.open(p)
    # Redimensionne pour un chargement rapide (max 1400px de large)
    if im.width > 1400:
        im = im.convert('RGB')
        im.thumbnail((1400, 10000))
        im.save(p, quality=82)
    print(name, Image.open(p).size, f'{os.path.getsize(p)//1024} Ko')
