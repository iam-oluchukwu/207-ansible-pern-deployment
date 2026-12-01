FROM node:22-alpine AS build
WORKDIR /app
RUN npm install --omit=dev react@19.1.1 react-dom@19.1.1 esbuild@0.25.9
COPY index.jsx .
RUN ./node_modules/.bin/esbuild index.jsx --bundle --minify --outfile=app.js

FROM nginx:alpine
COPY --from=build /app/app.js /usr/share/nginx/html/app.js
COPY index.html /usr/share/nginx/html/index.html
COPY default.conf.template /etc/nginx/templates/default.conf.template
