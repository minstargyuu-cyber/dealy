# DEALY. 공유 미리보기 (1200x630)
#
# 장면: 비어 있는 택배 상자. 우리가 푸는 문제("뭘 담을지 모르겠다")가 그림 하나로 읽힌다.
# 글자는 왼쪽, 상자는 오른쪽. 가운데 정렬을 버려 글자와 사진이 겹치지 않는다.
# 상자 안쪽에만 브랜드 색 빛 — 답이 곧 들어올 자리.
# 사진: Unsplash (Kelli McClintock), 상업적 사용 가능.
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

FONT, PHOTO, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1200, 630
INK, MUTED, BRAND = (22, 24, 29), (95, 102, 114), (255, 90, 44)


def f(size, weight):
    ft = ImageFont.truetype(FONT, size)
    try:
        ft.set_variation_by_axes([weight])
    except Exception:
        pass
    return ft


src = Image.open(PHOTO).convert("RGB")
img = None  # 아래에서 사진 바탕색을 뽑아 쓴다

# 상자: 오른쪽에 크게
pw = 680
ph = round(src.height * pw / src.width)
ph_img = src.resize((pw, ph), Image.LANCZOS)
# 사진 자체의 바탕색을 캔버스 색으로 쓴다 (이어 붙인 자리가 안 보이게)
paper = ph_img.getpixel((6, 6))
img = Image.new("RGB", (W, H), paper)
# 오른쪽·아래는 화면 밖으로 넘겨 가장자리가 안 보이게 한다
px, py = W - pw + 60, H - ph + 24

layer = Image.new("RGB", (W, H), paper)
layer.paste(ph_img, (px, py))

# 네모난 사진 티가 안 나게 가장자리를 부드럽게 (흐린 사각 마스크 — 띠가 안 생긴다)
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).rectangle([px + 50, py + 70, W, H], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(45))
img = Image.composite(layer, img, mask)

# 상자 안쪽 빛
glow = Image.new("RGB", (W, H), (0, 0, 0))
ImageDraw.Draw(glow).ellipse([px + 160, py + 140, px + pw - 160, py + 320], fill=BRAND)
glow = glow.filter(ImageFilter.GaussianBlur(70))
img = ImageChops.add(img, glow.point(lambda v: int(v * 0.5)))

d = ImageDraw.Draw(img)
big, sub, mark = f(72, 800), f(30, 500), f(27, 900)
L = 76

d.text((L, 70), "DEALY", font=mark, fill=INK)
d.text((L + d.textlength("DEALY", font=mark) + 2, 70), ".", font=mark, fill=BRAND)

y = 236
for ln in ["뭘 담을지", "모르겠다면"]:
    d.text((L, y), ln, font=big, fill=INK)
    y += 90

d.text((L, y + 26), "질문 5개면, 답은 하나", font=sub, fill=MUTED)

img.save(OUT, quality=94)
print("saved", OUT)
