<?php
session_start();
// Permet d'activer l'affichage des erreurs (à restreindre pour la prod)
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);

// Initialisation du Client API
require_once(dirname(__FILE__) . '/class/ApiClient.php');

// Vérification de l'état de l'API au démarrage du site
$system_status = ApiClient::get('/health');

if (!$system_status['success'] || $system_status['data']['api'] !== 'up') {
    $_SESSION['messages']['errors'][] = "Le service est temporairement indisponible. Veuillez réessayer plus tard."; // A revoir avec l'api directement !
}

// Routage global via le Routeur
require_once(dirname(__FILE__) . '/Router.php');
Router::route();
