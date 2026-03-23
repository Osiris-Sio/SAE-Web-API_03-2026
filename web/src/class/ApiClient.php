<?php
/**
 * Client pour communiquer avec l'API Node.js/Express
 */
class ApiClient {
    // L'URL de l'API dans le réseau Docker (service 'api')
    private static $baseUrl = "http://api:3070/api";

    /**
     * Effectue une requête POST vers l'API
     */
    public static function post($endpoint, $data) {
        $url = self::$baseUrl . $endpoint;
        // Création de la ressource cURL
        $ch = curl_init($url);

        // On demande à cURL de retourner le résultat de la requête
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true); 

        // On envoie les données au format JSON
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        
        // On définit le header pour indiquer que l'on envoie du JSON
        curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type:application/json'));

        // On définit le timeout de la requête
        curl_setopt($ch, CURLOPT_TIMEOUT, 5);
        
        $response = curl_exec($ch); // Exécution de la requête
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); // On récupère le code HTTP
        curl_close($ch); // On ferme la ressource cURL
        
        // Si le code HTTP est entre 200 et 300, on retourne le résultat
        if ($status >= 200 && $status < 300) {
            return json_decode($response, true); // On décode le résultat JSON
        }
        return false; // Sinon on retourne false
    }

    /**
     * Effectue une requête GET vers l'API
     */
    public static function get($endpoint) {
        $url = self::$baseUrl . $endpoint;
        // Création de la ressource cURL
        $ch = curl_init($url);
        
        // On demande à cURL de retourner le résultat de la requête
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        // On définit le timeout de la requête
        curl_setopt($ch, CURLOPT_TIMEOUT, 5);
        
        $response = curl_exec($ch); // Exécution de la requête
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); // On récupère le code HTTP
        curl_close($ch); // On ferme la ressource cURL

        // Si le code HTTP est entre 200 et 300, on retourne le résultat
        if ($status >= 200 && $status < 300) {
            return json_decode($response, true); // On décode le résultat JSON
        }
        return false; // Sinon on retourne false
    }
}
