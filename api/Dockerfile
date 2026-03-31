FROM node:20-alpine

WORKDIR /app

# On installe les dépendances au build de l'image
COPY package*.json ./
RUN npm install

# Copie de tout le projet
COPY . .

# Build TypeScript (et Prisma client)
RUN npm run build

EXPOSE 3070

# Lancement en mode production (Node.js pur)
CMD ["npm", "run", "start"]