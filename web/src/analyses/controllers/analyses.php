<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';
require_once dirname(__FILE__) . '/../../class/ApiClient.php';

/**
 * Contrôleur pour la visualisation des données et les prédictions
 */
class Analyses {
    public static function handleRequest() {
        // Sécurisation : accès réservé aux utilisateurs connectés
        $isAuthorized = myAuthClass::is_auth($_SESSION);
        if (!$isAuthorized) {
            header('Location: index.php?action=login');
            exit();
        }

        $action = isset($_GET['action']) ? $_GET['action'] : 'analyses';
        $data = [
            'agents'  => [],
            'maps'    => [],
            'matches' => [],
            'players' => [],
            'current_view' => $action
        ];

        /**
         * Chargement ciblé des données selon l'action demandée
         */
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

        // Affichage de la vue
        require_once dirname(__FILE__) . '/../views/analyses.php';
    }
}
