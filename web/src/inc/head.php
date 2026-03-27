<!doctype html>
<html lang="fr" data-theme="light">
<head>
    <meta charset="utf-8">
    <title>ValOracle - Projet SAE</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" type="image/svg+xml" href="img/favicon.svg">
    <link rel="stylesheet" href="css/pico.css">
    <link rel="stylesheet" href="css/logo.css">
    <link rel="stylesheet" href="css/toast.css">
    <link rel="stylesheet" href="css/nav.css">
    <link rel="stylesheet" href="css/analyses.css">
    <link rel="stylesheet" href="css/predictions.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js" defer></script>
    
    <script>
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    </script>
</head>
<body>
    <header>
        <nav class="container">
            <ul>
                <li>
                    <strong>
                        <a href="index.php" class="header-logo-container">
                            <div class="header-logo-image">
                                <?php echo file_get_contents(dirname(__FILE__) . '/../img/logo.svg'); ?>
                            </div>
                            ValOracle
                        </a>
                    </strong>
                </li>
            </ul>

            <!-- Bouton Hamburger mobile -->
            <button id="hamburger-toggle" class="hamburger" aria-label="Menu Principal" type="button">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 12H21M3 6H21M3 18H21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>

            <!-- Menu de navigation (Normal sur desktop, Drawer sur mobile) -->
            <ul id="nav-menu" class="nav-menu-mobile">
                <li><a href="index.php">Accueil</a></li>
                <?php if (isset($isAuthorized) && $isAuthorized) { ?>
                    <li>
                        <details class="dropdown">
                            <summary>Analyses</summary>
                            <ul>
                                <li><a href="index.php?action=data_agents">Agents</a></li>
                                <li><a href="index.php?action=data_maps">Maps</a></li>
                                <li><a href="index.php?action=data_matches">Matchs</a></li>
                                <li><a href="index.php?action=data_players">Joueurs</a></li>
                                <li><a href="index.php?action=data_events">Événements</a></li>

                            </ul>
                        </details>
                    </li>
                    <li>
                        <details class="dropdown">
                            <summary>Prédictions</summary>
                            <ul>
                                <li><a href="index.php?action=pred_agent">Oracle Agent</a></li>
                                <li><a href="index.php?action=pred_duel">Duel 1v1</a></li>
                            </ul>
                        </details>
                    </li>
                    <li><a href="index.php?action=logout" role="button" class="secondary">Déconnexion</a></li>
                <?php } else { ?>
                    <li><a href="index.php?action=login" role="button">Connexion</a></li>
                <?php } ?>
                <li class="nav-theme-item">
                    <a href="#" id="theme-toggle" class="secondary theme-toggle-btn" aria-label="Changer de thème" title="Changer de thème"></a>
                </li>
            </ul>
        </nav>
    </header>

    <div id="nav-overlay" class="nav-overlay"></div>

    <!-- Système de notifications -->
    <div id="toast-container">
        <?php if (isset($_SESSION['flash_error'])) { ?>
            <article class="toast toast-error">
                <header>
                    <strong>Erreur</strong>
                    <span class="closebtn">&times;</span>
                </header>
                <div class="toast-content">
                    <?= htmlspecialchars($_SESSION['flash_error']); ?>
                </div>
            </article>
            <?php unset($_SESSION['flash_error']); ?>
        <?php } ?>

        <?php if (isset($_SESSION['flash_success'])) { ?>
            <article class="toast toast-success">
                <header>
                    <strong>Succès</strong>
                    <span class="closebtn">&times;</span>
                </header>
                <div class="toast-content">
                    <?= htmlspecialchars($_SESSION['flash_success']); ?>
                </div>
            </article>
            <?php unset($_SESSION['flash_success']); ?>
        <?php } ?>
    </div>
