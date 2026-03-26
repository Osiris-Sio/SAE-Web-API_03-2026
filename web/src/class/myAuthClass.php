<?php
require_once dirname(__FILE__) . '/ApiClient.php';

/**
 * Classe gérant l'authentification des utilisateurs auprès de l'API ValOracle.
 * 
 * Cette classe fait l'interface entre le client PHP et l'API Node.js pour
 * toutes les opérations liées aux comptes utilisateurs et à la sécurité.
 */
class myAuthClass {

    /**
     * Authentifie un utilisateur via l'API Node.js.
     * 
     * Cette méthode envoie l'e-mail et le mot de passe à l'API. Si les
     * identifiants sont corrects, elle retourne les informations de l'utilisateur
     * incluant son token d'accès et son statut d'administrateur.
     *
     * @param string $email    L'adresse e-mail de l'utilisateur.
     * @param string $password Le mot de passe en clair (sera hashé côté API).
     * @return array Retourne un tableau avec 'success' (bool), 'user' (tableau) ou 'message' (erreur).
     */
    public static function authenticate($email, $password) {
        $response = ApiClient::post('/auth/login', [
            'email' => $email,
            'password' => $password
        ]);

        // Si l'API renvoie un succès (code HTTP 200)
        if ($response['success']) {
            $data = $response['data'];
            
            // On vérifie la présence du token de session indispensable
            if (isset($data['token']) && !empty($data['token'])) {
                return [
                    'success' => true,
                    'user' => [
                        'username' => $data['username'] ?? 'Utilisateur',
                        'email'    => $data['email'] ?? $email,
                        'token'    => $data['token'],
                        'is_admin' => (isset($data['is_admin']) && $data['is_admin'] === true)
                    ]
                ];
            }
        }

        // En cas d'échec, on retourne le message d'erreur de l'API ou un message générique
        return [
            'success' => false,
            'message' => $response['data']['message'] ?? 'Identifiants incorrects ou erreur serveur.'
        ];
    }

    /**
     * Crée un nouveau compte utilisateur via l'API.
     * 
     * Envoie les données d'inscription à l'API. En cas de succès, l'API retourne
     * automatiquement un token permettant de connecter l'utilisateur immédiatement.
     *
     * @param string $username Le pseudonyme choisi.
     * @param string $email    L'e-mail de l'utilisateur.
     * @param string $password Le mot de passe choisi.
     * @return array Retourne un tableau avec 'success' (bool) et 'user' ou 'message'.
     */
    public static function register($username, $email, $password) {
        $response = ApiClient::post('/auth/register', [
            'username' => $username,
            'email' => $email,
            'password' => $password
        ]);

        if ($response['success'] && isset($response['data']['token'])) {
            $data = $response['data'];
            return [
                'success' => true,
                'user' => [
                    'username' => $username,
                    'email' => $email,
                    'token' => $data['token'],
                    'is_admin' => (isset($data['is_admin']) && $data['is_admin'] === true)
                ]
            ];
        }

        return [
            'success' => false,
            'message' => $response['data']['message'] ?? 'Erreur lors de l’inscription.'
        ];
    }

    /**
     * Vérifie si un utilisateur est actuellement authentifié dans la session PHP.
     * 
     * Cette méthode utilitaire permet de savoir si l'utilisateur peut accéder
     * à certaines parties protégées du site sans refaire d'appel API.
     *
     * @param array $currentSession Référence à la variable globale $_SESSION.
     * @return bool True si l'utilisateur est connecté, False sinon.
     */
    public static function is_auth($currentSession) {
        return (isset($currentSession['login']) && !empty($currentSession['login']));
    }
}
