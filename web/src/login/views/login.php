<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>
    <main>
        <article>
            <header>
                <h1>Connexion à ValOracle</h1>
            </header>

            <form action="index.php?action=login" method="post">
                <label for="email">
                    Adresse e-mail
                    <input type="email" placeholder="votre@email.com" name="email" required>
                </label>

                <label for="password">
                    Mot de passe
                    <input type="password" placeholder="Mot de passe" name="password" required>
                </label>
                
                <input type="submit" name="connect" value="Se connecter" />
            </form>

            <footer>
                <p>Nouveau sur ValOracle ? <a href="index.php?action=register">Créez votre compte ici</a>.</p>
            </footer>
        </article>
        
        <?php
        // Inclusion du contrôleur de messages interactif
        require_once dirname(__FILE__) . '/../../inc/message.php';
        ?>
    </main>
    <?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
