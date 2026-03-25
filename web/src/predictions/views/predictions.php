<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

    <main class="container">
        <header>
            <hgroup>
                <h1>Analyse & Prédictions</h1>
                <p>Consultez les statistiques en temps réel <i>(selon les données enregistrées)</i></p>
            </hgroup>
        </header>

        <!-- Section Statistiques des Agents -->
        <article>
            <header>
                <h2>Popularité des Agents</h2>
            </header>
            
            <?php if (empty($data['agents'])) { ?>
                <div class="predictions-empty-state">
                    <p><i>Aucune donnée d'agent disponible pour le moment (API en attente).</i></p>
                    <small>L'API doit renvoyer un tableau d'objets : [{ "agent_name": "...", "total_utilization": "..." }]</small>
                </div>
            <?php } else { ?>
                <figure>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Agent</th>
                                <th scope="col">Utilisation Totale (%)</th>
                                <th scope="col">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($data['agents'] as $agent) { ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($agent['agent_name']); ?></strong></td>
                                    <td><?= htmlspecialchars($agent['total_utilization']); ?>%</td>
                                    <td><mark class="ins">✓ Stable</mark></td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>

        <!-- Section Statistiques des Maps -->
        <article>
            <header>
                <h2>Statistiques des Cartes (Maps)</h2>
            </header>
            
            <?php if (empty($data['maps'])) { ?>
                <div class="predictions-empty-state">
                    <p><i>Aucune donnée de carte disponible.</i></p>
                    <small>L'API doit renvoyer : [{ "map_name": "...", "times_played": "...", "attack_win_percent": "..." }]</small>
                </div>
            <?php } else { ?>
                <figure>
                    <table class="striped">
                        <thead>
                            <tr>
                                <th scope="col">Carte</th>
                                <th scope="col">Jouée</th>
                                <th scope="col">Victoires Attaque</th>
                                <th scope="col">Victoires Défense</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($data['maps'] as $map) { ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($map['map_name']); ?></strong></td>
                                    <td><?= htmlspecialchars($map['times_played']); ?> fois</td>
                                    <td class="stat-win-attack"><?= htmlspecialchars($map['attack_win_percent']); ?>%</td>
                                    <td class="stat-win-defense"><?= htmlspecialchars($map['defense_win_percent']); ?>%</td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>

        <!-- Section Événements à venir -->
        <section>
            <h2>Événements & Tournois</h2>
            <div class="grid">
                <?php if (empty($data['events'])) { ?>
                    <article class="predictions-event-loading">
                        <p>Chargement des événements futurs...</p>
                    </article>
                <?php } else { ?>
                    <?php foreach ($data['events'] as $event) { ?>
                        <article>
                            <header>
                                <strong><?= htmlspecialchars($event['title']); ?></strong>
                            </header>
                            <p>
                                <small>📅 <?= htmlspecialchars($event['dates']); ?></small><br>
                                <small>📍 <?= htmlspecialchars($event['location']); ?></small>
                            </p>
                            <footer>
                                <strong>Cashprize : <?= htmlspecialchars($event['prize_pool']); ?></strong>
                            </footer>
                        </article>
                    <?php } ?>
                <?php } ?>
            </div>
        </section>

    </main>

    <?php
    include(dirname(__FILE__) . '/../../inc/footer.php'); 
    ?>
