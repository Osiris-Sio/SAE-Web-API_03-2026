<?php
require_once dirname(__FILE__) . '/../../class/myAuthClass.php';
require_once dirname(__FILE__) . '/../../class/ApiClient.php';

/**
 * Contrôleur pour la visualisation des données et les prédictions
 */
class Predictions {
    public static function handleRequest() {
        // Sécurisation : accès réservé aux utilisateurs connectés
        $isAuthorized = myAuthClass::is_auth($_SESSION);
        if (!$isAuthorized) {
            header('Location: index.php?action=login');
            exit();
        }

        /**
         * APPEL API : Statistiques des Agents
         * A faire : joindre l'endpoint GET /api/stats/agents dans l'API
         */
        $agentsStats = ApiClient::get('/stats/agents');

        /**
         * APPEL API : Statistiques des Maps
         * A faire : joindre l'endpoint GET /api/stats/maps dans l'API
         */
        $mapsStats = ApiClient::get('/stats/maps');

        /**
         * APPEL API : Événements à venir
         * A faire : joindre l'endpoint GET /api/events dans l'API
         */
        $events = ApiClient::get('/events');

        // On met un message d'erreur si l'API ne répond pas
        if (!$agentsStats || !$mapsStats || !$events) {
            $_SESSION['error'] = 'Erreur lors de la récupération des données';
        }

        // Préparation des données pour la vue (on injecte des tableaux vides si l'API ne répond pas encore)
        $data = [
            'agents' => $agentsStats ?? [],
            'maps'   => $mapsStats ?? [],
            'events' => $events ?? []
        ];

        // Affichage de la vue
        require_once dirname(__FILE__) . '/../views/predictions.php';
    }
}
