<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';
require_once dirname(__FILE__) . '/../../class/ApiClient.php';

/**
 * Contrôleur pour la catégorie Prédictions (IA & Simulation)
 * Accessible à tous les utilisateurs authentifiés
 */
class Predictions {
    public static function handleRequest() {
        // Sécurisation : accès réservé aux utilisateurs connectés
        $isAuthorized = myAuthClass::is_auth($_SESSION);
        if (!$isAuthorized) {
            header('Location: index.php?action=login');
            exit();
        }

        $isAdmin = (isset($_SESSION['user']['is_admin']) && $_SESSION['user']['is_admin'] === true);
        $action = isset($_GET['action']) ? $_GET['action'] : 'predictions';

        // Données transmises à la vue (avec listes pour les selects)
        $data = [
            'prediction_agent' => null,
            'prediction_duel' => null,
            'current_agent' => $_GET['agent'] ?? null,
            'player_a' => $_GET['player_a'] ?? null,
            'player_b' => $_GET['player_b'] ?? null,
            'current_view' => $action,
            'is_admin' => $isAdmin,
            'agents' => [],
            'players' => []
        ];

        // Chargement des listes pour les formulaires
        $respAgents = ApiClient::get('/agents');
        $data['agents'] = ($respAgents['success'] && is_array($respAgents['data'])) ? $respAgents['data'] : [];
        
        $respPlayers = ApiClient::get('/players');
        $data['players'] = ($respPlayers['success'] && is_array($respPlayers['data'])) ? $respPlayers['data'] : [];

        /**
         * 1. Prédiction Agent (IA Oracle)
         */
        if ($action === 'pred_agent' && $data['current_agent']) {
            $response = ApiClient::get('/predictions/agent?name=' . urlencode($data['current_agent']));
            $data['prediction_agent'] = ($response['success']) ? $response['data'] : null;
        }

        /**
         * 2. Prédiction Duel (IA Simulation)
         */
        if ($action === 'pred_duel' && $data['player_a'] && $data['player_b']) {
            $endpoint = '/predictions/duel?player_a=' . urlencode($data['player_a']) . '&player_b=' . urlencode($data['player_b']);
            $response = ApiClient::get($endpoint);
            $data['prediction_duel'] = ($response['success']) ? $response['data'] : null;
        }

        /**
         * 3. Données annexes (nécessaires pour les sélecteurs par exemple)
         */
        // On pourrait charger la liste des joueurs ici pour des select, 
        // mais on garde les text inputs pour l'instant comme demandé.

        // Affichage de la vue parente
        require_once dirname(__FILE__) . '/../views/predictions.php';
    }
}
