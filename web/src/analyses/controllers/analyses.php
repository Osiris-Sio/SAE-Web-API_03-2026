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
         * Traitement de la suppression (Réservé aux admins)
         */
        if (strpos($action, 'delete_') === 0 && $isAdmin) {
            $type = str_replace('delete_', '', $action);
            $id = $_GET['id'] ?? '';
            $endpoint = "/$type" . "s/$id"; // Ex: /agents/Jett ou /matches/123
            
            // Cas particuliers de pluriels ou d'endpoints
            if ($type === 'match') $endpoint = "/matches/$id";
            
            $response = ApiClient::delete($endpoint);
            if ($response['success']) {
                $_SESSION['flash_success'] = "Suppression réussie !";
            } else {
                $_SESSION['flash_error'] = "Erreur lors de la suppression.";
            }
            header('Location: index.php?action=data_' . $type . 's');
            exit();
        }

        /**
         * Traitement de l'ajout et de la modification (Réservé aux admins)
         */
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && (strpos($action, 'add_') === 0 || strpos($action, 'edit_') === 0)) {
            if (!$isAdmin) {
                $_SESSION['flash_error'] = "Action non autorisée.";
                header('Location: index.php?action=analyses');
                exit();
            }

            $isEdit = strpos($action, 'edit_') === 0;
            $type = $isEdit ? str_replace('edit_', '', $action) : str_replace('add_', '', $action);
            $id = $_GET['id'] ?? '';
            
            $endpoint = "/$type" . "s" . ($isEdit ? "/$id" : "");
            if ($type === 'match') $endpoint = "/matches" . ($isEdit ? "/$id" : "");

            $payload = [];
            switch ($type) {
                case 'agent':
                    $payload = ['agent_name' => $_POST['agent_name'], 'total_utilization' => (float)$_POST['total_utilization']];
                    break;
                case 'map':
                    $payload = [
                        'map_name' => $_POST['map_name'],
                        'times_played' => (int)$_POST['times_played'],
                        'attack_win_percent' => $_POST['attack_win_percent'],
                        'defense_win_percent' => (100 - (int)$_POST['attack_win_percent']) . '%'
                    ];
                    break;
                case 'match':
                    $payload = [
                        'event_id' => (int)$_POST['event_id'], 'match_title' => $_POST['match_title'],
                        'team1' => $_POST['team1'], 'team2' => $_POST['team2'],
                        'score' => $_POST['score'], 'date_matches' => $_POST['date_matches']
                    ];
                    break;
                case 'player':
                    $payload = [
                        'player' => $_POST['player'], 'team' => $_POST['team'],
                        'rating' => (float)$_POST['rating'], 'acs' => (int)$_POST['acs'], 'kd_ratio' => (float)$_POST['kd_ratio']
                    ];
                    break;
                case 'event':
                    $payload = [
                        'title' => $_POST['title'], 'subtitle' => $_POST['subtitle'],
                        'dates' => $_POST['dates'], 'prize_pool' => $_POST['prize_pool'], 'location' => $_POST['location']
                    ];
                    break;
            }

            $response = $isEdit ? ApiClient::put($endpoint, $payload) : ApiClient::post($endpoint, $payload);
            
            if ($response['success']) {
                $_SESSION['flash_success'] = ($isEdit ? "Modification" : "Ajout") . " réussi !";
                header('Location: index.php?action=data_' . $type . 's');
                exit();
            } else {
                $_SESSION['flash_error'] = "Erreur : " . ($response['data']['message'] ?? 'Erreur inconnue');
            }
        }

        // Si on demande la vue de modification, on charge d'abord les données actuelles
        if (strpos($action, 'edit_') === 0 && $isAdmin) {
            $type = str_replace('edit_', '', $action);
            $id = $_GET['id'] ?? '';
            $endpoint = "/$type" . "s/$id";
            if ($type === 'match') $endpoint = "/matches/$id";
            
            $response = ApiClient::get($endpoint);
            $data['values'] = $response['success'] ? $response['data'] : [];
            
            if ($type === 'match') {
                $respEvents = ApiClient::get('/events');
                $data['events'] = ($respEvents['success']) ? $respEvents['data'] : [];
            }

            require_once dirname(__FILE__) . '/../views/add_analysis.php'; // On réutilise add_analysis pour edit
            return;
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
