<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

    <main class="container">
        <header>
            <hgroup>
                <?php
                    $title = "Analyses Globales";
                    if (isset($data['current_view']) && $data['current_view'] === 'data_agents') $title = "Analyses : Agents";
                    if (isset($data['current_view']) && $data['current_view'] === 'data_maps') $title = "Analyses : Cartes";
                    if (isset($data['current_view']) && $data['current_view'] === 'data_matches') $title = "Analyses : Matchs";
                    if (isset($data['current_view']) && $data['current_view'] === 'data_players') $title = "Analyses : Joueurs";
                ?>
                <h1><?= $title; ?></h1>
                <p>Consultez les statistiques récupérées directement depuis l'API</p>
            </hgroup>
        </header>

        <!-- Section Statistiques des Agents -->
        <?php if (isset($data['current_view']) && ($data['current_view'] === 'data_agents' || $data['current_view'] === 'analyses')) { ?>
        <article>
            <header>
                <h2>Popularité des Agents</h2>
            </header>
            
            <?php if (empty($data['agents'])) { ?>
                <div class="analyses-empty-state">
                    <p><i>Aucune donnée d'agent disponible pour le moment.</i></p>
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
                                    <td><strong><?= htmlspecialchars($agent['agent_name'] ?? ''); ?></strong></td>
                                    <td><?= htmlspecialchars($agent['total_utilization'] ?? '0'); ?>%</td>
                                    <td>
                                        <!-- Status de l'agent en fonction de son utilisation -->
                                        <?php 
                                            $util = (float)($agent['total_utilization'] ?? 0);
                                            if ($util >= 50) {
                                                echo '<mark class="ins">🔥 Meta</mark>';
                                            } elseif ($util >= 20) {
                                                echo '<mark>✓ Stable</mark>';
                                            } else {
                                                echo '<small>📉 Occasionnel</small>';
                                            }
                                        ?>
                                    </td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>
        <?php } ?>

        <!-- Section Statistiques des Maps -->
        <?php if (isset($data['current_view']) && ($data['current_view'] === 'data_maps' || $data['current_view'] === 'analyses')) { ?>
        <article>
            <header>
                <h2>Statistiques des Cartes (Maps)</h2>
            </header>
            
            <?php if (empty($data['maps'])) { ?>
                <div class="analyses-empty-state">
                    <p><i>Aucune donnée de carte disponible.</i></p>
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
                                    <td><strong><?= htmlspecialchars($map['map_name'] ?? ''); ?></strong></td>
                                    <td><?= htmlspecialchars($map['times_played'] ?? 0); ?> fois</td>
                                    <td class="stat-win-attack"><?= htmlspecialchars(trim($map['attack_win_percent'] ?? '0', '%')) . '%'; ?></td>
                                    <td class="stat-win-defense"><?= htmlspecialchars(trim($map['defense_win_percent'] ?? '0', '%')) . '%'; ?></td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>
        <?php } ?>

        <!-- Section Statistiques des Joueurs -->
        <?php if (isset($data['current_view']) && ($data['current_view'] === 'data_players' || $data['current_view'] === 'analyses')) { ?>
        <article>
            <header>
                <h2>Performances des Joueurs</h2>
            </header>
            
            <?php if (empty($data['players'])) { ?>
                <div class="analyses-empty-state">
                    <p><i>Aucune donnée de joueur disponible.</i></p>
                </div>
            <?php } else { ?>
                <figure>
                    <table class="striped">
                        <thead>
                            <tr>
                                <th scope="col">Joueur</th>
                                <th scope="col">Équipe</th>
                                <th scope="col">Rating</th>
                                <th scope="col">ACS</th>
                                <th scope="col">K/D</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($data['players'] as $player) { ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($player['player'] ?? ''); ?></strong></td>
                                    <td><?= htmlspecialchars($player['team'] ?? 'N/A'); ?></td>
                                    <td><?= htmlspecialchars($player['rating'] ?? '0.0'); ?></td>
                                    <td><?= htmlspecialchars($player['acs'] ?? '0'); ?></td>
                                    <td><?= htmlspecialchars($player['kd_ratio'] ?? '0.0'); ?></td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>
        <?php } ?>

        <!-- Section Matchs -->
        <?php if (isset($data['current_view']) && ($data['current_view'] === 'data_matches' || $data['current_view'] === 'analyses')) { ?>
        <article>
            <header>
                <h2>Historique des Matchs</h2>
            </header>
            
            <?php if (empty($data['matches'])) { ?>
                <div class="analyses-empty-state">
                    <p><i>Aucun match à afficher.</i></p>
                </div>
            <?php } else { ?>
                <figure>
                    <table class="striped">
                        <thead>
                            <tr>
                                <th scope="col">Date</th>
                                <th scope="col">Équipe 1</th>
                                <th scope="col">Score</th>
                                <th scope="col">Équipe 2</th>
                                <th scope="col">Tournoi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($data['matches'] as $match) { ?>
                                <tr>
                                    <td><small><?= htmlspecialchars($match['date_matches'] ?? ''); ?></small></td>
                                    <td><strong><?= htmlspecialchars($match['team1'] ?? ''); ?></strong></td>
                                    <td><?= htmlspecialchars($match['score'] ?? 'vs'); ?></td>
                                    <td><strong><?= htmlspecialchars($match['team2'] ?? ''); ?></strong></td>
                                    <td><small><?= htmlspecialchars($match['match_title'] ?? ''); ?></small></td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </figure>
            <?php } ?>
        </article>
        <?php } ?>

    </main>

    <?php
    include(dirname(__FILE__) . '/../../inc/footer.php'); 
    ?>
