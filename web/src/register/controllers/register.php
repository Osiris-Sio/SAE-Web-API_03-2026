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
                if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['messages']['errors'][] = 'Le format de l\'adresse e-mail est invalide.';
                    header('Location: index.php?action=register');
                    exit();
                }

                if (strlen($password) < 8) {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['messages']['errors'][] = 'Le mot de passe doit contenir au moins 8 caractères.';
                    header('Location: index.php?action=register');
                    exit();
                }

                if ($password !== $verify_password) {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['messages']['errors'][] = 'Les mots de passe ne correspondent pas.'; // A revoir avec l'api directement !
                    header('Location: index.php?action=register');
                    exit();
                }

                // Inscription via l'API
                $newUser = myAuthClass::register($username, $email, $password);
                
                if ($newUser) {
                    unset($_SESSION['form_data']); // On vide la mémoire tampon
                    $_SESSION['messages']['confirm'][] = 'Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.';
                    header('Location: index.php?action=login');
                    exit();
                } else {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['messages']['errors'][] = 'Impossible de créer le compte. L\'identifiant ou l\'adresse e-mail est peut-être déjà utilisé.'; // A revoir avec l'api directement !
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
