<?php
session_start(); // Démarrage de la session
// Permet d'activer l'affichage des erreurs
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);
require_once(dirname(__FILE__) . '/../class/myAuthClass.php');

// Vérifie si l'utilisateur est autorisé
$isAuthorized = myAuthClass::is_auth($_SESSION);

if (!$isAuthorized) {
    include dirname(__FILE__).'/../login.php';
    exit(1);
}
