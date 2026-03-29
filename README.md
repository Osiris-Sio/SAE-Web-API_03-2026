# ValOracle - SAE Dev API

ValOracle est une plateforme complète d'analyse de données et de prédictions statistiques pour l'e-sport (spécifiquement Valorant). Ce projet a été réalisé dans le cadre de la **SAE BUT Informatique**.

## 👥 Auteurs (Groupe 6)

- **Louis AMEDRO** (Architecture PHP) (Osiris Sio)
- **Lysandre PACE-BOULNOIS** (Développement Node.js) (Novachocolat)
- **Enzo CIUFFA** (Gestion SQL) (Fr0st16)

---

## 🏗️ Architecture du Projet

Le projet est entièrement conteneurisé avec **Docker** et repose sur une architecture en trois couches :

1. **Frontend (Web)** : PHP 8.2 servant l'interface utilisateur (Pico CSS).
2. **Backend (API)** : Node.js (TypeScript) avec Express et Prisma ORM.
3. **Database (DB)** : PostgreSQL 16 pour le stockage des statistiques pro et des utilisateurs.

---

## 🛠️ Stack Technique

- **Interface Web** :
  - **Langage** : PHP
  - **Design** : Pico CSS (Mode sombre/clair natif)
  - **Visualisation** : Chart.js
  - **Formatage** : Prettier et ESLint
- **API REST** :
  - **Langage** : TypeScript / Node.js
  - **Framework** : Express
  - **ORM** : Prisma
  - **Doc** : Swagger / Bruno
- **Infrastructure** :
  - **Orchestration** : Docker Compose
  - **Réseau** : Traefik (Proxy inverse & SSL)

---

## 🚀 Déploiement

### Pré-requis

- **Docker** et **Docker Compose** installés.
- Un fichier `.env` à la racine (voir `.env.example`).

### Installation Locale

1. Clonez le dépôt :

```bash
git clone https://github.com/IUT-Calais/sae-but-informatique-2-projet-web-api-dockerise-groupe-6.git
cd sae-but-informatique-2-projet-web-api-dockerise-groupe-6
```

2. Vérifiez que votre .env est correct :

```bash
docker compose config
```

Vous devriez voir les informations de vos differents conteneurs, et notamment l'interpretation de votre NAME dans les différents container_name. si vous voyez encore apparaitre {NAME}\_postgres, {NAME}\_api, et {NAME}\_web, alors votre .env n'est pas correct et doit être ajusté avant d'aller plus loin. Un .env.example est disponible à la racine pour vous aider.

3. Créez le réseau web :

```bash
docker network create web
```

4. Lancez les conteneurs :

```bash
docker compose build --no-cache
docker compose up -d
```

5. Accédez aux services :

- **Site Web** : [http://localhost:8080](http://localhost:8080)
- **API (Swagger)** : [http://localhost:3070/api/docs/](http://localhost:3070/api/docs/)

6. Pour arrêter les conteneurs :

```bash
docker compose down -v
```

---

## 📂 Structure des Dossiers

- **/web** : Contient le code source de l'interface PHP.
  - `/src/class` : Classes utilitaires (ApiClient, Auth).
  - `/src/analyses` : Contrôleurs et vues pour les données statistiques.
  - `/src/predictions` : Système d'Oracle et Simulateur de duels.
- **/api** : Code source du backend Node.js.
  - `/src/routes` : Définition des endpoints REST.
  - `/prisma` : Schéma de la base de données et scripts de seed.
  - `/bruno` : Collection de tests pour l'API.
- **/db** : Scripts SQL d'initialisation de la base de données.

---

## 🔮 Fonctionnalités Clés

### 📊 Analyses de Données

- Consultation des statistiques serveurs pour les **Agents**, **Maps**, **Matchs** et **Joueurs**.
- Système **CRUD complet** pour les administrateurs (Ajout/Modif/Suppr).

### 📈 Moteur de Prédictions Statistiques

- **Oracle Agent** : Analyse la viabilité d'un agent sur la meta actuelle via un algorithme de corrélation.
- **Simulateur de Duel 1v1** : Calcule l'issue probante d'un affrontement entre deux joueurs pro basé sur leurs métriques de performance historiques.

### 🔑 Sécurité

- Gestion des rôles (**Admin / Utilisateur**).
- Authentification via **JWT** (API) et sessions sécurisées (Web).
- Mots de passe chiffrés avec **BCRYPT**.

### Authentification :

Compte utilisateur standard :

- Email : user@valOracle.com
- Mot de passe : UserNormal@\*

---

Compte administrateur :

- Email : admin@valOracle.com
- Mot de passe : GesUi1@dmInù

---

## 🧪 Tests API (Bruno)

Une collection Bruno est disponible dans le dossier `api/bruno/` pour tester manuellement tous les endpoints de l'API.

## ⚖️ Licence

Ce projet est réalisé à des fins pédagogiques dans le cadre du BUT Informatique.
© 2026 Osiris Corporation.
