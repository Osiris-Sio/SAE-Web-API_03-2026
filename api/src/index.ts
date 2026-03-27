// api/src/index.ts

// Importation Express depuis app.ts
import { app } from './app.js'

// Démarrage serveur sur le port défini dans .env ou 3070 par défaut
const port = process.env.API_PORT ?? 3070

// Lancement du serveur et affichage d'un message de confirmation
app.listen(port, () => {
  console.log(`API running on port ${port}`)
})
