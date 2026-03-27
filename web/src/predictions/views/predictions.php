<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

<main class="container">
    <header>
        <hgroup>
            <?php
                $title = "Moteur de Prédictions ValOracle";
                $view = $data['current_view'] ?? 'predictions';
                
                switch($view) {
                    case 'pred_agent': $title = "Statistiques : Spécialistes Agents"; break;
                    case 'pred_duel': $title = "Simulateur : Analyse Duel 1v1"; break;
                    case 'predictions': $title = "Prédictions & Simulations"; break;
                }
            ?>
            <h1><?= $title; ?></h1>
            <p>Analyse statistique au service de la performance stratégique</p>
        </hgroup>
    </header>

    <!-- Menu des catégories de prédictions -->
    <nav class="predictions-nav">
        <ul class="predictions-nav-list">
            <li>
                <a href="index.php?action=pred_agent" 
                   class="predictions-nav-link <?= ($view === 'pred_agent' || $view === 'predictions') ? 'active' : 'secondary'; ?>">
                   🔮 Oracle Agent
                </a>
            </li>
            <li>
                <a href="index.php?action=pred_duel" 
                   class="predictions-nav-link <?= ($view === 'pred_duel') ? 'active' : 'secondary'; ?>">
                   ⚔️ Simulateur 1v1
                </a>
            </li>
        </ul>
    </nav>

    <?php
    // Dispatcher de vues sécurisé
    if ($view === 'pred_agent') {
        include(dirname(__FILE__) . '/view_agent.php');
    } 
    elseif ($view === 'pred_duel') {
        include(dirname(__FILE__) . '/view_duel.php');
    }
    else {
        // Vue par défaut (affichage des deux simulateurs)
        include(dirname(__FILE__) . '/view_agent.php');
        echo '<hr style="margin: 3rem 0;">';
        include(dirname(__FILE__) . '/view_duel.php');
    }
    ?>

</main>

<?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
