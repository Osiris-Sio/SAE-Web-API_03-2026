<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>
    <main>
        <article>
            <header>
                <h1>Connexion à ValOracle</h1>
            </header>

            <form action="index.php?action=login" method="post">
                <label for="email">
                    Adresse e-mail
                    <input type="email" placeholder="votre@email.com" name="email" value="<?= isset($_SESSION['form_data']['email']) ? htmlspecialchars($_SESSION['form_data']['email']) : '' ?>" required>
                </label>
<?php unset($_SESSION['form_data']['email']); ?>

                <label for="password">
                    Mot de passe
                    <input type="password" placeholder="Mot de passe" name="password" minlength="8" required>
                </label>

                <label>
                    <input type="checkbox" class="password-toggle">
                    Afficher le mot de passe
                </label>
                
                <input type="submit" name="connect" value="Se connecter" />
            </form>

            <footer>
                <p>Nouveau sur ValOracle ? <a href="index.php?action=register">Créez votre compte ici</a>.</p>
            </footer>
        </article>
    </main>
    <?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
