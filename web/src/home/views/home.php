<?php include dirname(__FILE__) . "/../../inc/head.php"; ?>

<link rel="stylesheet" href="css/home.css">

<main class="container">
    <!-- Section d'introduction -->
    <section class="hero-section">
        <hgroup>
            <h1>ValOracle</h1>
            <p>Plateforme d'analyse stratégique pour Valorant.</p>
        </hgroup>
        <div class="hero-actions">
            <?php if (!isset($_SESSION['login'])) { ?>
                <a href="index.php?action=login" role="button">Se connecter</a>
                <a href="index.php?action=register" role="button" class="secondary outline">S'inscrire</a>
            <?php } else { ?>
                <a href="index.php?action=data_agents" role="button">Parcourir les données</a>
            <?php } ?>
        </div>
    </section>

    <!-- Grille de fonctionnalités -->
    <div class="grid">
        <article>
            <header><h3>📊 Statistiques</h3></header>
            <p>Analysez les performances des agents et les taux de victoire sur chaque carte.</p>
            <footer><a href="index.php?action=data_agents">Voir les Agents</a></footer>
        </article>

        <article>
            <header><h3>⚡ Prédictions</h3></header>
            <p>Évaluez la viabilité d'un agent dans une composition d'équipe donnée.</p>
            <footer><a href="index.php?action=data_predictions">Lancer une prédiction</a></footer>
        </article>

        <article>
            <header><h3>📅 Historique</h3></header>
            <p>Retrouvez l'historique complet des matchs et des événements enregistrés.</p>
            <footer><a href="index.php?action=data_matches">Voir les Matchs</a></footer>
        </article>
    </div>

    <!-- Section Équipe -->
    <article class="team-section">
        <header><h2>Équipe ValOracle</h2></header>
        <div class="grid">
            <div>
                <span>💻</span><br>
                <strong>Louis AMEDRO</strong>
                <p><small>Architecture PHP</small></p>
            </div>
            <div>
                <span>⚡</span><br>
                <strong>Lysandre PACE-BOULNOIS</strong>
                <p><small>Développement Node.js</small></p>
            </div>
            <div>
                <span>🗄️</span><br>
                <strong>Enzo CIUFFA</strong>
                <p><small>Gestion SQL</small></p>
            </div>
        </div>
        <footer>
            <p><small>Projet universitaire (BUT Informatique) - ULCO.</small></p>
        </footer>
    </article>
</main>

<?php include dirname(__FILE__) . "/../../inc/footer.php"; ?>
