<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>
    <main class="container">
        <article>
            <header>
                <h1>Création d'un compte sur ValOracle</h1>
            </header>

            <form action="index.php?action=register" method="post">
                <label for="username">
                    Nom d'utilisateur
                    <input type="text" placeholder="MonPseudo" name="username" value="<?= isset($_SESSION['form_data']['username']) ? htmlspecialchars($_SESSION['form_data']['username']) : '' ?>" required>
                </label>

                <label for="email">
                    Adresse e-mail
                    <input type="email" placeholder="votre@email.com" name="email" value="<?= isset($_SESSION['form_data']['email']) ? htmlspecialchars($_SESSION['form_data']['email']) : '' ?>" required>
                </label>
<?php unset($_SESSION['form_data']); ?>

                <label for="password">
                    Mot de passe
                    <input type="password" placeholder="Mot de passe" name="password" required>
                </label>

                <label for="verify_password">
                    Vérifier le mot de passe
                    <input type="password" placeholder="Vérifier le mot de passe" name="verify_password" required>
                </label>
                
                <input type="submit" name="register" value="Créer un compte" />
            </form>

            <footer>
                <p>Vous avez déjà un compte ? <a href="index.php?action=login">Connectez-vous ici</a>.</p>
            </footer>
        </article>
    </main>
<?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
