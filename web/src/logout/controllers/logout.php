<?php
class Logout {
    public static function handleRequest() {
        session_destroy();
        header('Location: index.php');
        exit();
    }
}
