# ---------- Build ----------
FROM node:22-alpine AS build
WORKDIR /app
# Dependências primeiro: a camada fica em cache enquanto o package-lock.json não mudar
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# O Vite grava a URL da API no bundle durante o build. É o endereço visto pelo NAVEGADOR, não pelo container.
ARG VITE_API_URL=http://localhost:8080/api/v1
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---------- Runtime ----------
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s \
    CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
