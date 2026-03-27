<?php
require_once dirname(__FILE__) . '/../../lib/myproject.lib.php';
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

/**
 * Contrôleur gérant l'inscription utilisateur
 */
class Register {
    public static function handleRequest() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            if (isset($_POST['register'])) {
                $username = $_POST['username'];
                $email = $_POST['email'];
                $password = $_POST['password'];
                $verify_password = $_POST['verify_password'];
                
                if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['flash_error'] = 'Format d\'email invalide.';
                    header('Location: index.php?action=register');
                    exit();
                }

                if ($password !== $verify_password) {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['flash_error'] = 'Les mots de passe ne correspondent pas.';
                    header('Location: index.php?action=register');
                    exit();
                }

                // Inscription via l'API
                $result = myAuthClass::register($username, $email, $password);
                
                if ($result['success']) {
                    $_SESSION['flash_success'] = 'Votre compte a été créé ! Connectez-vous dès maintenant.';
                    unset($_SESSION['form_data']); 
                    header('Location: index.php?action=login');
                    exit();
                } else {
                    $_SESSION['form_data'] = ['username' => $username, 'email' => $email];
                    $_SESSION['flash_error'] = $result['message'] ?? 'Erreur lors de la création du compte.';
                    header('Location: index.php?action=register');
                    exit();
                }
            }
        } else {
            require_once dirname(__FILE__) . '/../views/register.php';
        }
    }
}
