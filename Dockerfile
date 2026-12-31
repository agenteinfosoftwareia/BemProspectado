FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build
# Data e hora desta publicação na tela de construção. O número muda a cada publicação
# do Jenkins, para o Docker nunca reaproveitar a hora de uma publicação anterior.
ARG PUBLICACAO=local
RUN echo "Publicação $PUBLICACAO" && node -e "import('./carimbo.mjs').then(({ carimbar }) => { const f = 'dist/bemprospectado/browser/em-construcao.html'; fs.writeFileSync(f, carimbar(fs.readFileSync(f, 'utf8'))); })"

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY k8s/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/bemprospectado/browser /usr/share/nginx/html
# Sorteia a chave do cookie do portão. Publicar de novo ou reiniciar pede a senha outra vez.
CMD ["/bin/sh", "-c", "c=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \\n'); [ ${#c} -eq 32 ] || exit 1; printf 'map $host $obra_chave { default %s; }\\nmap $cookie_obra_bp $obra_fechada { default 1; %s 0; }\\n' $c $c > /tmp/obra.conf; exec nginx -g 'daemon off;'"]
