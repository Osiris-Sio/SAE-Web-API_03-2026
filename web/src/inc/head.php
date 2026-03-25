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
    
    <script>
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    </script>
</head>
<body>
    <header>
        <nav>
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
            <ul>
                <li><a href="index.php">Accueil</a></li>
                <?php if (isset($isAuthorized) && $isAuthorized) { ?>
                    <li><a href="#" >Prédictions</a></li>
                    <li><a href="index.php?action=logout" role="button" class="secondary">Déconnexion</a></li>
                <?php } else { ?>
                    <li><a href="index.php?action=login" role="button">Connexion</a></li>
                <?php } ?>
                <li>
                    <a href="#" id="theme-toggle" class="secondary" style="text-decoration: none; display: flex; align-items: center; margin-left: 10px;" aria-label="Changer de thème" title="Changer de thème"></a>
                </li>
            </ul>
        </nav>
    </header>

    <script src="js/theme.js"></script>
    <script src="js/toast.js"></script>
    <script src="js/password-toggle.js"></script>

