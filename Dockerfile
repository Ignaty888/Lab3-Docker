FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY src ./src
ARG APP_MODE=full
ENV APP_MODE=${APP_MODE}
EXPOSE 3000
CMD ["node", "src/app.js"]
