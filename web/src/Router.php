<?php
class Router {
    public static function route() {
        $action = isset($_GET['action']) ? $_GET['action'] : 'home';

        switch ($action) {
            case 'login':
                require_once dirname(__FILE__) . '/login/controllers/login.php';
                Login::handleRequest();
                break;
            case 'register':
                require_once dirname(__FILE__) . '/register/controllers/register.php';
                Register::handleRequest();
                break;
            case 'logout':
                require_once dirname(__FILE__) . '/logout/controllers/logout.php';
                Logout::handleRequest();
                break;
            case 'mentions_legales':
                require_once dirname(__FILE__) . '/legal/controllers/legal.php';
                Legal::handleRequest();
                break;
            case 'predictions':
                require_once dirname(__FILE__) . '/predictions/controllers/predictions.php';
                Predictions::handleRequest();
                break;
            case 'home':
            default:
                require_once dirname(__FILE__) . '/home/controllers/home.php';
                Home::handleRequest();
                break;
        }
    }
}
