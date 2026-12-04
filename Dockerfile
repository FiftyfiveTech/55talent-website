FROM alpine:3.20 AS build
WORKDIR /site
COPY 55talent.com/ ./
RUN rm -f _headers && find . -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.json' -o -name '*.xml' -o -name '*.txt' \) -size +1k -exec gzip -9 -k -n {} +

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /site/ /usr/share/nginx/html/
EXPOSE 8080
