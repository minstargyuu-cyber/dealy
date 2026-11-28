# DEALY. 공유 미리보기 (1200x630)
#
# 생각: 이 사이트가 하는 일은 "질문에 답하면 하나를 골라 준다" 이다.
# 그래서 배너를 그리지 않고 질문지 자체를 그린다. 설명 문구보다 형태가 먼저 읽힌다.
#
# 색: 흰 바탕 + 먹색 글자. 브랜드 주황은 글자에 쓰지 않는다 (흰 바탕에서 3:1 뿐이라 글자로는 못 쓴다).
#     고른 답의 채워진 동그라미와 로고의 마침표, 두 군데에만 쓴다.
# 글꼴: Noto Sans KR 한 가족. 굵기 차이(900/700/400)로만 위계를 만든다.
import sys
from PIL import Image, ImageDraw, ImageFont

FONT, OUT = sys.argv[1], sys.argv[2]

W, H = 1200, 630
PAPER = (255, 255, 255)
INK = (22, 24, 29)        # 흰 바탕에서 16.9:1
MUTED = (95, 102, 114)    # 흰 바탕에서 5.6:1
HAIR = (233, 236, 239)
MARK = (232, 70, 26)      # brand-strong. 도형에만 쓴다


def f(size, weight):
    ft = ImageFont.truetype(FONT, size)
    try:
        ft.set_variation_by_axes([weight])
    except Exception:
        pass
    return ft


img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)

L = 96
wordmark = f(32, 900)
question = f(78, 800)
answer = f(38, 500)
answer_on = f(38, 700)
foot = f(27, 400)

# 로고
d.text((L, 70), "DEALY", font=wordmark, fill=INK)
d.text((L + d.textlength("DEALY", font=wordmark) + 2, 70), ".", font=wordmark, fill=MARK)

# 질문
d.text((L, 158), "뭘 사야 할지 모르겠다면?", font=question, fill=INK)

# 답 두 개 — 아래쪽이 골라진 상태
rows = [
    ("검색하고 비교하다 한참", False),
    ("질문 5개 답하고 1분", True),
]
y = 300
for label, picked in rows:
    cx, cy = L + 20, y + 30
    if picked:
        d.ellipse([cx - 19, cy - 19, cx + 19, cy + 19], fill=MARK)
        d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=PAPER)
        d.text((L + 60, y + 6), label, font=answer_on, fill=INK)
    else:
        d.ellipse([cx - 19, cy - 19, cx + 19, cy + 19], outline=(186, 193, 202), width=3)
        d.text((L + 60, y + 6), label, font=answer, fill=MUTED)
    y += 86

# 바닥 — 구분선은 두지 않는다. 여백만으로 충분하다
d.text((L, H - 104), "답하면 상품 하나와, 왜 그걸 골랐는지까지 알려 드려요", font=foot, fill=MUTED)

img.save(OUT, quality=95)
print("saved", OUT, img.size)
