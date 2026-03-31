FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Ajout d'une DATABASE_URL factice pour le build
ENV DATABASE_URL="postgresql://user:pass@localhost:5432/db"
RUN npx prisma generate
RUN npm run build

EXPOSE 3070

CMD ["node", "dist/index.js"]