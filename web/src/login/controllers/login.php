<?php
require_once dirname(__FILE__) . '/../../lib/myproject.lib.php';
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

/**
 * Contrôleur gérant la logique de connexion en déléguant à l'API
 */
class Login {
    public static function handleRequest() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            if (isset($_POST['connect'])) {
                $email = $_POST['email'];
                $password = $_POST['password'];
                
                // Authentification (appel API via myAuthClass)
                $currentUser = myAuthClass::authenticate($email, $password);
                
                if ($currentUser && isset($currentUser["username"])) {
                    // Si l'API renvoie les données utilisateur, on authentifie la session
                    unset($_SESSION['form_data']); // On nettoie les anciennes données
                    $_SESSION['messages']['confirm'][] = 'Ravi de vous revoir, ' . $currentUser['username'] . ' !';
                    $_SESSION['login'] = $currentUser['username'];
                    $_SESSION['user'] = $currentUser;
                    header('Location: index.php');
                    exit();
                } else {
                    $_SESSION['form_data']['email'] = $email;
                    $_SESSION['messages']['errors'][] = 'L\'adresse e-mail ou le mot de passe est incorrect.'; // A revoir avec l'api directement !
                    header('Location: index.php?action=login');
                    exit();
                }
            }
        } else {
            // Affichage de la vue
            require_once dirname(__FILE__) . '/../views/login.php';
        }
    }
}
