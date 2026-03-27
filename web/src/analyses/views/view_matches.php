<article>
    <header style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0;">Historique des Matchs</h2>
        <?php if ($data['is_admin']) { ?>
            <a href="index.php?action=add_match" role="button" class="contrast outline" style="padding: 5px 15px; font-size: 0.8rem;">+ Ajouter</a>
        <?php } ?>
    </header>
    
    <?php if (!empty($data['matches'])) { ?>
        <figure>
            <table class="striped">
                <thead>
                    <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Équipe 1</th>
                        <th scope="col">Score</th>
                        <th scope="col">Équipe 2</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($data['matches'] as $match) { ?>
                        <tr>
                            <td><small><?= htmlspecialchars($match['date_matches'] ?? ''); ?></small></td>
                            <td><strong><?= htmlspecialchars($match['team1'] ?? ''); ?></strong></td>
                            <td><?= htmlspecialchars($match['score'] ?? 'vs'); ?></td>
                            <td><strong><?= htmlspecialchars($match['team2'] ?? ''); ?></strong></td>
                        </tr>
                    <?php } ?>
                </tbody>
            </table>
        </figure>
    <?php } else { ?>
        <p><i>Aucun match disponible.</i></p>
    <?php } ?>
</article>
