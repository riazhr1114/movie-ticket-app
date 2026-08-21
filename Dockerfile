FROM node:20-alpine as first
WORKDIR /app 
COPY package*.json ./ 
RUN npm install 
COPY . . 

FROM first as final 
RUN npm install --production 
COPY . . 
EXPOSE 3000
CMD ["node", "index.js"]
