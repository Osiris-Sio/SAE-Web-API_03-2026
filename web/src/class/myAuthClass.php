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

        /**
         * A ajouter ! : L'API Node.js doit recevoir le username/password,
         * vérifier en base de données PostgreSQL via Prisma,
         * et retourner un objet JSON contenant les infos de l'utilisateur.
         */

        if ($response && isset($response['user'])) {
            return $response['user'];
        }

        return false;
    }

    /**
     * Crée un nouvel utilisateur via l'API Node.js
     *
     * @param string $username Le nom d'utilisateur
     * @param string $email L'adresse e-mail
     * @param string $password Le mot de passe
     * @return array|bool Les données de l'utilisateur créé ou faux
     */
    public static function register($username, $email, $password) {
        $data = [
            'username' => $username,
            'email' => $email,
            'password' => $password
        ];

        // Appel de l'endpoint d'inscription (à créer sur Node.js)
        $response = ApiClient::post('/auth/register', $data);

        /**
         * A ajouter ! : L'API Node.js doit recevoir les infos,
         * créer l'utilisateur via Prisma, et retourner un objet JSON. 
         */

        if ($response && isset($response['user'])) {
            return $response['user'];
        }

        return false;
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
