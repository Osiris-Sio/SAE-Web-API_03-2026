<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

<main class="container">
    <header>
        <hgroup>
            <?php
                $title = "Analyses Globales";
                $view = $data['current_view'] ?? 'analyses';
                
                switch($view) {
                    case 'data_agents': $title = "Analyses : Agents"; break;
                    case 'data_maps': $title = "Analyses : Cartes"; break;
                    case 'data_matches': $title = "Analyses : Matchs"; break;
                    case 'data_players': $title = "Analyses : Joueurs"; break;
                    case 'data_events': $title = "Analyses : Événements"; break;
                    case 'data_predictions': $title = "Prédictions d'Agents"; break;
                }
            ?>
            <h1><?= $title; ?></h1>
            <p>Statistiques avancées issues de l'API ValOracle</p>
        </hgroup>
    </header>

    <?php
    // Dispatcher de vues
    if ($view === 'data_predictions') {
        include('view_predictions.php');
    } 
    elseif ($view === 'analyses') {
        // Vue globale : on affiche tout
        include('view_agents.php');
        include('view_maps.php');
        include('view_players.php');
        include('view_matches.php');
        include('view_events.php');
    } 
    else {
        // Vues spécifiques
        if ($view === 'data_agents') include('view_agents.php');
        if ($view === 'data_maps') include('view_maps.php');
        if ($view === 'data_players') include('view_players.php');
        if ($view === 'data_matches') include('view_matches.php');
        if ($view === 'data_events') include('view_events.php');
    }
    ?>

</main>

<?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
