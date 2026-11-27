# DEALY. 배포용 이미지
# 로컬 Node 24 와 맞춘다
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# 사이트 주소는 빌드 때 박힌다 (sitemap.xml·robots.txt·공유 미리보기가 정적으로 만들어진다).
# 도메인을 연결한 뒤에는 fly.toml 의 값을 바꾸고 다시 fly deploy 해야 반영된다
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# 빌드 때는 쿠팡 열쇠가 없다. 상품이 들어가는 쪽은 10분마다 다시 그려지므로
# 배포 직후 저장본을 읽어 제대로 채워진다
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
# su-exec: 디스크 권한을 맞춘 뒤 보통 사용자로 내려가기 위해 쓴다 (아래 시작 스크립트)
RUN apk add --no-cache su-exec \
  && addgroup -g 1001 nodejs && adduser -u 1001 -G nodejs -S nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Fly 디스크는 root 것으로 붙으므로, 켤 때 한 번 주인을 바꿔 주고 보통 사용자로 내려간다.
# (이걸 안 하면 쿠팡 저장본을 쓸 때 권한 오류가 난다)
RUN printf '%s\n' '#!/bin/sh' 'set -e' 'mkdir -p /app/data' 'chown -R nextjs:nodejs /app/data' 'exec su-exec nextjs node server.js' > /start.sh \
  && chmod +x /start.sh
EXPOSE 3000
CMD ["/start.sh"]
