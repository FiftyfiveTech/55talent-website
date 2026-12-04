FROM alpine:3.24.4 AS build
WORKDIR /site
COPY 55talent.com/ ./
RUN rm -f _headers && find . -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.json' -o -name '*.xml' -o -name '*.txt' \) -size +1k -exec gzip -9 -k -n {} +

FROM nginx:1.30.8-alpine3.24-slim
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/* /docker-entrypoint.d/*
COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /site/ /usr/share/nginx/html/
USER 101
EXPOSE 8080
