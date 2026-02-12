FROM node:22-alpine

WORKDIR /app

COPY ./package*.json /app/

RUN npm i

ENV NODE_ENV=production

CMD [ "npm", "run", "start:prod" ]
