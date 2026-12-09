# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Vite bakes these into the static build.
ARG VITE_SITE_URL=""
ARG VITE_PINTEREST_VERIFY=""
ARG VITE_NEWSLETTER_ENDPOINT=""
ENV VITE_SITE_URL=$VITE_SITE_URL \
    VITE_PINTEREST_VERIFY=$VITE_PINTEREST_VERIFY \
    VITE_NEWSLETTER_ENDPOINT=$VITE_NEWSLETTER_ENDPOINT
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
