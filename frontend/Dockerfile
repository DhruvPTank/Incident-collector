FROM node:22-alpine AS build

WORKDIR /app

ARG API_URL=http://localhost:3000/api

COPY ./package*.json /app/

RUN npm i

COPY . /app/

ENV VITE_API_URL=${API_URL}

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY ./nginx.conf /etc/nginx/nginx.conf
