FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5173

# Vite requires --host to bind to 0.0.0.0
CMD ["npm", "run", "dev", "--", "--host"]
