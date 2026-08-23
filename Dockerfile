# STAGE 1: BUILD
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

# STAGE 2: RUNTIME
FROM nginx:alpine AS runtime

COPY --from=build /app/dist/mentalhealth-app/browser /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Railway dodeljuje pravi port preko PORT environment varijable u runtime-u; nginx-ov
# ugrađeni entrypoint sam radi envsubst nad *.template fajlovima iz /etc/nginx/templates
# pre pokretanja. 8080 je podrazumevana vrednost za lokalno Docker Compose pokretanje.
ENV PORT=8080
EXPOSE 8080
