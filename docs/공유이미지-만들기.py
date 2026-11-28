# DEALY. 공유 미리보기 이미지 (1200x630)
# 폰트: Noto Sans KR (OFL). 글자를 그림으로 구워 내보내므로 폰트 파일은 배포에 포함하지 않는다.
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = sys.argv[1]
OUT = sys.argv[2]
STYLE = sys.argv[3] if len(sys.argv) > 3 else "cream"

W, H = 1200, 630
BRAND = (255, 90, 44)
INK = (22, 24, 29)
MUTED = (95, 102, 114)

if STYLE == "cream":
    BG, FG, SUB, CHIP_BG, CHIP_FG = (255, 241, 234), INK, MUTED, (255, 255, 255), BRAND
elif STYLE == "ink":
    BG, FG, SUB, CHIP_BG, CHIP_FG = INK, (255, 255, 255), (170, 176, 186), (40, 43, 50), (255, 160, 130)
else:  # white
    BG, FG, SUB, CHIP_BG, CHIP_FG = (255, 255, 255), INK, MUTED, (246, 247, 249), BRAND


def f(size, weight):
    ft = ImageFont.truetype(FONT, size)
    try:
        ft.set_variation_by_axes([weight])
    except Exception:
        pass
    return ft


img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# 브랜드 색 띠 (왼쪽)
d.rectangle([0, 0, 14, H], fill=BRAND)

PAD = 86
logo = f(40, 900)
big = f(86, 800)
mid = f(38, 500)
chip_f = f(27, 600)

# 로고
d.text((PAD, 74), "DEALY", font=logo, fill=FG)
lw = d.textlength("DEALY", font=logo)
d.text((PAD + lw + 2, 74), ".", font=logo, fill=BRAND)

# 큰 글씨
y = 186
for line in ["뭘 사야 할지", "모르겠다면"]:
    d.text((PAD, y), line, font=big, fill=FG)
    y += 104

# 설명
d.text((PAD, y + 26), "AI가 질문 몇 개로 골라 드려요", font=mid, fill=SUB)

# 칩
x = PAD
cy = H - 128
for label in ["질문 5개면 끝", "고른 이유까지", "매일 가격 기록"]:
    tw = d.textlength(label, font=chip_f)
    w = tw + 44
    d.rounded_rectangle([x, cy, x + w, cy + 56], radius=28, fill=CHIP_BG)
    d.text((x + 22, cy + 13), label, font=chip_f, fill=CHIP_FG)
    x += w + 14

img.save(OUT, quality=92)
print("saved", OUT, img.size)
