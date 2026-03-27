<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';

class Legal {
    public static function handleRequest() {
        // Optionnel : on récupère isAuthorized si notre header en a besoin
        $isAuthorized = myAuthClass::is_auth($_SESSION);

        // Affichage de la vue
        require_once dirname(__FILE__) . '/../views/legal.php';
    }
}
