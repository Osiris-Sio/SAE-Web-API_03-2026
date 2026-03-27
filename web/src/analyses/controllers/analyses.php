<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';
require_once dirname(__FILE__) . '/../../class/ApiClient.php';

/**
 * Contrôleur pour la visualisation des données et les analyses
 */
class Analyses {
    public static function handleRequest() {
        // Sécurisation : accès réservé aux utilisateurs connectés
        $isAuthorized = myAuthClass::is_auth($_SESSION);
        if (!$isAuthorized) {
            header('Location: index.php?action=login');
            exit();
        }

        // Vérification du rôle administrateur (si présent dans la session)
        $isAdmin = false;
        if (isset($_SESSION['user']['is_admin']) && $_SESSION['user']['is_admin'] === true) {
            $isAdmin = true;
        }

        $action = isset($_GET['action']) ? $_GET['action'] : 'analyses';
        $data = [
            'agents'  => [],
            'maps'    => [],
            'matches' => [],
            'players' => [],
            'events'  => [],
            'prediction' => null,
            'current_view' => $action,
            'is_admin' => $isAdmin,
            'values' => $_POST
        ];

        /**
         * Traitement de l'ajout de données (Réservé aux admins)
         */
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && strpos($action, 'add_') === 0) {
            if (!$isAdmin) {
                $_SESSION['flash_error'] = "Action non autorisée. Vous devez être administrateur.";
                header('Location: index.php?action=analyses');
                exit();
            }

            $endpoint = '';
            $redirect = '';
            $payload = [];

            switch ($action) {
                case 'add_agent':
                    $endpoint = '/agents'; $redirect = 'data_agents';
                    $payload = [
                        'agent_name' => $_POST['agent_name'] ?? '',
                        'total_utilization' => (float)($_POST['total_utilization'] ?? 0)
                    ];
                    break;
                case 'add_map':
                    $endpoint = '/maps'; $redirect = 'data_maps';
                    $attack_val = (int)str_replace('%', '', $_POST['attack_win_percent'] ?? '0');
                    $defense_val = 100 - $attack_val;
                    $payload = [
                        'map_name' => $_POST['map_name'] ?? '',
                        'times_played' => (int)($_POST['times_played'] ?? 0),
                        'attack_win_percent' => $attack_val . '%',
                        'defense_win_percent' => $defense_val . '%'
                    ];
                    break;
                case 'add_match':
                    $endpoint = '/matches'; $redirect = 'data_matches';
                    $payload = [
                        'event_id' => (int)($_POST['event_id'] ?? 0),
                        'team1' => $_POST['team1'] ?? '',
                        'score' => $_POST['score'] ?? '',
                        'team2' => $_POST['team2'] ?? '',
                        'match_title' => $_POST['match_title'] ?? '',
                        'date_matches' => $_POST['date_matches'] ?? ''
                    ];
                    break;
                case 'add_player':
                    $endpoint = '/players'; $redirect = 'data_players';
                    $payload = [
                        'player' => $_POST['player'] ?? '',
                        'team' => $_POST['team'] ?? '',
                        'rating' => (float)($_POST['rating'] ?? 0),
                        'acs' => (int)($_POST['acs'] ?? 0),
                        'kd_ratio' => (float)($_POST['kd_ratio'] ?? 0)
                    ];
                    break;
                case 'add_event':
                    $endpoint = '/events'; $redirect = 'data_events';
                    $payload = [
                        'title' => $_POST['title'] ?? '',
                        'subtitle' => $_POST['subtitle'] ?? '',
                        'dates' => $_POST['dates'] ?? '',
                        'prize_pool' => $_POST['prize_pool'] ?? '',
                        'location' => $_POST['location'] ?? ''
                    ];
                    break;
            }

            if ($endpoint) {
                $response = ApiClient::post($endpoint, $payload);
                if ($response['success']) {
                    $_SESSION['flash_success'] = "Ajout réussi !";
                    header('Location: index.php?action=' . $redirect);
                    exit();
                } else {
                    $_SESSION['flash_error'] = "Erreur : " . ($response['data']['message'] ?? 'Erreur inconnue');
                }
            }
        }

        /**
         * Chargement ciblé des données selon l'action demandée
         */
        
        // Si formulaire d'ajout de match, on a besoin de la liste des events pour le select
        if ($action === 'add_match') {
            $respEvents = ApiClient::get('/events');
            $data['events'] = ($respEvents['success'] && is_array($respEvents['data'])) ? $respEvents['data'] : [];
        }

        // Si on demande la vue d'ajout (nécessite d'être admin)
        if (strpos($action, 'add_') === 0) {
            if (!$isAdmin) {
                $_SESSION['flash_error'] = "Accès refusé. Section réservée aux administrateurs.";
                header('Location: index.php?action=analyses');
                exit();
            }
            require_once dirname(__FILE__) . '/../views/add_analysis.php';
            return;
        }

        // Gestion des prédictions
        if ($action === 'data_predictions') {
            $agent_name = $_GET['agent'] ?? 'Jett';
            $response = ApiClient::get('/predictions/agent?name=' . urlencode($agent_name));
            $data['prediction'] = ($response['success']) ? $response['data'] : null;
            $data['current_agent'] = $agent_name;
        }

        // Chargement des autres données pour affichage
        if ($action === 'data_agents' || $action === 'analyses') {
            $response = ApiClient::get('/agents');
            $data['agents'] = ($response['success'] && is_array($response['data'])) ? $response['data'] : [];
        }

        if ($action === 'data_maps' || $action === 'analyses') {
            $response = ApiClient::get('/maps');
            $data['maps'] = ($response['success'] && is_array($response['data'])) ? $response['data'] : [];
        }

        if ($action === 'data_matches' || $action === 'analyses') {
            $response = ApiClient::get('/matches');
            $data['matches'] = ($response['success'] && is_array($response['data'])) ? $response['data'] : [];
        }

        if ($action === 'data_players' || $action === 'analyses') {
            $response = ApiClient::get('/players');
            $data['players'] = ($response['success'] && is_array($response['data'])) ? $response['data'] : [];
        }

        if ($action === 'data_events' || $action === 'analyses') {
            $response = ApiClient::get('/events');
            $data['events'] = ($response['success'] && is_array($response['data'])) ? $response['data'] : [];
        }

        // Affichage de la vue
        require_once dirname(__FILE__) . '/../views/analyses.php';
    }
}
