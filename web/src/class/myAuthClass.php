<?php
require_once dirname(__FILE__) . '/ApiClient.php';

/**
 * Classe gérant l'authentification des utilisateurs via l'API
 */
class myAuthClass {
    /**
     * Authentifie l'utilisateur via un appel à l'API Node.js
     *
     * @param string $email L'adresse e-mail de l'utilisateur
     * @param string $password Le mot de passe
     * @return array|bool Les données de l'utilisateur ou faux
     */
    public static function authenticate($email, $password) {
        // Données envoyées à l'API
        $data = [
            'email' => $email,
            'password' => $password
        ];

        // Appel de l'endpoint d'authentification (Endpoint à créer sur Node.js)
        $response = ApiClient::post('/auth/login', $data);

        if ($response['success'] && isset($response['data']['token'])) {
            return [
                'success' => true,
                'user' => [
                    'username' => $response['data']['username'],
                    'email' => $response['data']['email'],
                    'token' => $response['data']['token']
                ]
            ];
        }

        return [
            'success' => false,
            'message' => isset($response['data']['message']) ? $response['data']['message'] : null
        ];
    }

    /**
     * Crée un nouvel utilisateur via l'API Node.js
     *
     * @param string $username Le nom d'utilisateur
     * @param string $email L'adresse e-mail
     * @param string $password Le mot de passe
     * @return array Les résultats de l'inscription ['success' => bool, 'message' => string]
     */
    public static function register($username, $email, $password) {
        $data = [
            'username' => $username,
            'email' => $email,
            'password' => $password
        ];

        // Appel de l'endpoint d'inscription (à créer sur Node.js)
        $response = ApiClient::post('/auth/register', $data);

        // L'API renvoie { "token": "..." } en cas de succès
        if ($response['success'] && isset($response['data']['token'])) {
            return [
                'success' => true,
                'user' => [
                    'username' => $username,
                    'email' => $email,
                    'token' => $response['data']['token']
                ]
            ];
        }

        return [
            'success' => false,
            'message' => isset($response['data']['message']) ? $response['data']['message'] : null
        ];
    }

    /**
     * Vérifie si l'utilisateur courant est authentifié en session
     *
     * @param array $currentSession La session courante ($_SESSION)
     * @return bool Vrai si l'utilisateur est authentifié
     */
    public static function is_auth($currentSession) {
        if (isset($currentSession['login']) && !empty($currentSession['login'])) {
            return true;
        }
        return false;
    }
}
