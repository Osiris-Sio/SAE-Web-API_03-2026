<?php
require_once dirname(__FILE__) . '/../../lib/myproject.lib.php';
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

/**
 * Contrôleur gérant la logique de connexion
 */
class Login {
    public static function handleRequest() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            if (isset($_POST['connect'])) {
                $email = $_POST['email'];
                $password = $_POST['password'];
                
                // Authentification via l'API
                $result = myAuthClass::authenticate($email, $password);
                
                if ($result['success']) {
                    $currentUser = $result['user'];
                    // Stockage en session
                    $_SESSION['login'] = $currentUser['username'];
                    $_SESSION['user'] = $currentUser;
                    $_SESSION['token'] = $currentUser['token']; // Doublon pour ApiClient
                    
                    $_SESSION['flash_success'] = 'Ravi de vous revoir, ' . $currentUser['username'] . ' !';
                    unset($_SESSION['form_data']); 
                    
                    header('Location: index.php');
                    exit();
                } else {
                    $_SESSION['form_data']['email'] = $email;
                    $_SESSION['flash_error'] = $result['message'] ?? 'L\'adresse e-mail ou le mot de passe est incorrect.';
                    header('Location: index.php?action=login');
                    exit();
                }
            }
        } else {
            require_once dirname(__FILE__) . '/../views/login.php';
        }
    }
}
