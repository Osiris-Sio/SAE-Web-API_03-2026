<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

<main class="container">
    <article>
        <header>
            <h1>Mentions Légales</h1>
        </header>

        <section>
            <h2>1. Éditeur de la plateforme</h2>
            <p><strong>Nom de l'entreprise (fictif):</strong> Osiris Corporation<br>
            <strong>Statut juridique :</strong> Outil étudiant fictif dans le cadre d'une SAE en BUT Informatique<br>
            <strong>Contacts :</strong> 
            <ul>
                <li><strong>Louis AMEDRO</strong> : louis.amedro@outlook.fr</li>
                <li><strong>Lysandre PACE-BOULNOIS</strong> : lysandre.pb@gmail.com</li>
                <li><strong>Enzo CIUFFA</strong> : enzociuffa16@gmail.com</li>
            </ul>
            </p>
            

            <h2>2. Hébergement</h2>
            <p>La plateforme <i>ValOracle</i> est hébergée sur les serveurs de <strong>JrCanDev</strong> prévus dans le cadre d'une évaluation académique.<br>
            <strong>Site web :</strong> <a href="https://jrcan.dev">https://jrcan.dev</a><br>
            <strong>Adresse :</strong> 19 Rue Louis David, 62100 Calais, France</p>

            <h2>3. Propriété intellectuelle</h2>
            <p>Le nom <i>ValOracle</i> et les illustrations sont une création étudiante.<br>
            Le terme <i>Valorant</i> et ses visuels appartiennent à <strong>Riot Games</strong>. Ce projet n'est ni affilié ni validé par Riot Games. Les données utilisées pour les prédictions sont purement éducatives.</p>

            <h2>4. Données Personnelles et RGPD</h2>
            <p>En créant un compte, seuls l'identifiant et les informations de session sont stockés.<br>
            Conformément aux lois de protection des données, vous disposez d'un droit de modification et de retrait de vos données en contactant l'équipe gérant ce projet étudiant.</p>

            <h2>5. Crédits tiers</h2>
            <p>Ce site utilise le framework CSS <strong>Pico CSS</strong>, distribué sous licence MIT. Nous remercions ses créateurs pour cet outil minimaliste et élégant.</p>

            <h2>6. Documentation Technique (Swagger)</h2>
            <p>Pour consulter la documentation technique de notre API REST, vous pouvez accéder à l'interface Swagger via le lien suivant :<br>
            <?php
                $host = $_SERVER['HTTP_HOST'];
                $swaggerUrl = (str_contains($host, 'localhost')) ? 'http://localhost:3070/api/docs' : '/api/docs';
            ?>
            <a href="<?= $swaggerUrl; ?>" target="_blank">Consulter la Documentation Swagger (API Docs)</a></p>
        </section>
    </article>
</main>

<?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
