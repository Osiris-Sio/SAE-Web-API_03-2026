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
        
        // On définit les headers
        $headers = array('Content-Type:application/json');
        if (isset($_SESSION['token'])) {
            $headers[] = 'Authorization: Bearer ' . $_SESSION['token'];
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        // On définit le timeout de la requête
        curl_setopt($ch, CURLOPT_TIMEOUT, 5);
        
        $response = curl_exec($ch); // Exécution de la requête
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); // On récupère le code HTTP
        curl_close($ch); // On ferme la ressource cURL
        
        $decoded = json_decode($response, true);

        // On retourne à la fois le code de statut et les données
        return [
            'status' => $status,
            'success' => ($status >= 200 && $status < 300),
            'data' => $decoded
        ];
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
        
        // On définit les headers
        $headers = array('Content-Type:application/json');
        if (isset($_SESSION['token'])) {
            $headers[] = 'Authorization: Bearer ' . $_SESSION['token'];
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        // On définit le timeout de la requête
        curl_setopt($ch, CURLOPT_TIMEOUT, 5);
        
        $response = curl_exec($ch); // Exécution de la requête
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); // On récupère le code HTTP
        curl_close($ch); // On ferme la ressource cURL

        $decoded = json_decode($response, true);

        return [
            'status' => $status,
            'success' => ($status >= 200 && $status < 300),
            'data' => $decoded
        ];
    }
    /**
     * Effectue une requête PUT vers l'API
     */
    public static function put($endpoint, $data) {
        $url = self::$baseUrl . $endpoint;
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "PUT"); // Force le verbe PUT
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        
        $headers = array('Content-Type:application/json');
        if (isset($_SESSION['token'])) {
            $headers[] = 'Authorization: Bearer ' . $_SESSION['token'];
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);
        
        $response = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        return [
            'status' => $status,
            'success' => ($status >= 200 && $status < 300),
            'data' => json_decode($response, true)
        ];
    }

    /**
     * Effectue une requête DELETE vers l'API
     */
    public static function delete($endpoint) {
        $url = self::$baseUrl . $endpoint;
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "DELETE"); // Force le verbe DELETE
        
        $headers = array('Content-Type:application/json');
        if (isset($_SESSION['token'])) {
            $headers[] = 'Authorization: Bearer ' . $_SESSION['token'];
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);
        
        $response = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        return [
            'status' => $status,
            'success' => ($status >= 200 && $status < 300),
            'data' => json_decode($response, true)
        ];
    }
}
