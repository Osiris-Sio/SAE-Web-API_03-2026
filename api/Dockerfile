FROM node:20-alpine

WORKDIR /app

# On installe les dépendances au build de l'image
COPY package*.json ./
RUN npm install

# Copie de tout le projet
COPY . .

# La génération Prisma et le démarrage sont gérés par le docker-compose
# pour permettre la synchronisation dynamique avec les volumes.

EXPOSE 3070

CMD ["npm", "run", "dev"]