# 1) Build Angular
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# 2) Serve with Nginx
FROM nginx:alpine

# SPA routing (Angular) -> fallback a index.html
RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia el build de producción (dist/Fiz/browser) al directorio de Nginx
COPY --from=build /app/dist/Fiz/browser /usr/share/nginx/html
EXPOSE 80
