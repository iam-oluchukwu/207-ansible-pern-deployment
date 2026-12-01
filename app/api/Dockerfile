FROM node:22-alpine
WORKDIR /app
RUN npm install --omit=dev pg@8.16.3
COPY app.js .
USER node
EXPOSE 5000
CMD ["node", "app.js"]
