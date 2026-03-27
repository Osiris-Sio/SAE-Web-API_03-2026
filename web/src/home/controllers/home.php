<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

class Home {
    public static function handleRequest() {
        // A ajouté ? : on passera par l'API via ApiClient.
        
        // Vérifie si l'utilisateur est autorisé pour la vue
        $isAuthorized = myAuthClass::is_auth($_SESSION);

        require_once dirname(__FILE__) . '/../views/home.php';
    }
}
