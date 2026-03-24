<?php
require_once dirname(__FILE__) . '/../../lib/myproject.lib.php';
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

/**
 * Contrôleur gérant la création de compte via l'API
 */
class Register {
    public static function handleRequest() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            if (isset($_POST['register'])) {
                $username = $_POST['username'];
                $email = $_POST['email'];
                $password = $_POST['password'];
                $verify_password = $_POST['verify_password'];
                
                // Vérifications de base côté PHP
                if ($password !== $verify_password) {
                    $_SESSION['messages']['errors'][] = 'Les mots de passe ne correspondent pas.';
                    header('Location: index.php?action=register');
                    exit();
                }

                // Inscription via l'API
                $newUser = myAuthClass::register($username, $email, $password);
                
                if ($newUser) {
                    $_SESSION['messages']['confirm'][] = 'Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.';
                    header('Location: index.php?action=login');
                    exit();
                } else {
                    $_SESSION['messages']['errors'][] = 'L\'API a refusé la création de compte (Identifiant ou e-mail déjà utilisé ?)';
                    header('Location: index.php?action=register');
                    exit();
                }
            }
        } else {
            // Affichage de la vue
            require_once dirname(__FILE__) . '/../views/register.php';
        }
    }
}
