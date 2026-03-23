<?php

require_once(dirname(__FILE__) . '/../vendor/autoload.php');

// Fonction pour récupérer une valeur passée en GET ou POST
function GETPOST($paramName)
{
    if (isset($_POST[$paramName]) && !empty($_POST[$paramName]))
        return $_POST[$paramName];
    if (isset($_GET[$paramName]) && !empty($_GET[$paramName]))
        return $_GET[$paramName];
    return null;
}

// Fonction pour vérifier si une valeur passée en GET ou POST existe
function GETPOSTISSET($paramName)
{
    return (isset($_POST[$paramName]) || isset($_GET[$paramName]));
}