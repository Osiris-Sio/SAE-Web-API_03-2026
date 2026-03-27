<?php
class Logout {
    public static function handleRequest() {
        // On vide la session proprement sans la détruire pour garder les messages flash
        $_SESSION = array();
        $_SESSION['messages']['confirm'][] = 'Vous avez été déconnecté avec succès. À bientôt !'; // A revoir avec l'api directement !
        header('Location: index.php');
        exit();
    }
}
