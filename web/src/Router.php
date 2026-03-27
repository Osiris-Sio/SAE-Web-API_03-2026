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
            case 'data_agents':
            case 'data_maps':
            case 'data_matches':
            case 'data_players':
            case 'data_events':
            case 'add_agent':
            case 'add_map':
            case 'add_match':
            case 'add_player':
            case 'add_event':
            case 'edit_agent':
            case 'edit_map':
            case 'edit_match':
            case 'edit_player':
            case 'edit_event':
            case 'delete_agent':
            case 'delete_map':
            case 'delete_match':
            case 'delete_player':
            case 'delete_event':
                require_once dirname(__FILE__) . '/analyses/controllers/analyses.php';
                Analyses::handleRequest();
                break;
            case 'predictions':
            case 'pred_agent':
            case 'pred_duel':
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
