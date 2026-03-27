<article>
    <header style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0;">Performance Joueurs</h2>
        <?php if ($data['is_admin']) { ?>
            <a href="index.php?action=add_player" role="button" class="contrast outline" style="padding: 5px 15px; font-size: 0.8rem;">+ Ajouter</a>
        <?php } ?>
    </header>
    
    <?php if (!empty($data['players'])) { ?>
        <div style="height: 300px; margin-bottom: 2rem;">
            <canvas id="playerChart" data-players='<?= htmlspecialchars(json_encode($data['players']), ENT_QUOTES, 'UTF-8'); ?>'></canvas>
        </div>
        <figure>
            <table class="striped">
                <thead>
                    <tr>
                        <th scope="col">Joueur</th>
                        <th scope="col">Équipe</th>
                        <th scope="col">ACS</th>
                        <th scope="col">K/D</th>
                    </tr>
                </thead>
                <tbody>
                    <?php 
                    $count = 0;
                    foreach ($data['players'] as $player) { 
                        if ($data['current_view'] === 'analyses' && $count >= 10) break;
                    ?>
                        <tr>
                            <td><strong><?= htmlspecialchars($player['player'] ?? ''); ?></strong></td>
                            <td><?= htmlspecialchars($player['team'] ?? 'N/A'); ?></td>
                            <td><?= htmlspecialchars($player['acs'] ?? '0'); ?></td>
                            <td><?= htmlspecialchars($player['kd_ratio'] ?? '0.0'); ?></td>
                        </tr>
                    <?php $count++; } ?>
                </tbody>
            </table>
        </figure>
    <?php } else { ?>
        <p><i>Aucune donnée disponible.</i></p>
    <?php } ?>
</article>
