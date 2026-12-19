# 1) Build Angular
FROM node:20-alpine AS build
WORKDIR /app

# Configuración de Angular con la que se compila (decide qué environment se incrusta):
#   production (por defecto) -> src/environments/environment.prod.ts
#   dev                      -> src/environments/environment.dev.ts
ARG CONFIGURATION=production

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration=${CONFIGURATION}

# 2) Serve with Nginx
FROM nginx:alpine

# SPA routing (Angular) -> fallback a index.html
RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia el build (dist/Fiz/browser) al directorio de Nginx
COPY --from=build /app/dist/Fiz/browser /usr/share/nginx/html
EXPOSE 80

# Docker marca el contenedor como unhealthy si Nginx deja de responder.
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
