<article>
    <header style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0;">Événements</h2>
        <?php if ($data['is_admin']) { ?>
            <a href="index.php?action=add_event" role="button" class="contrast outline" style="padding: 5px 15px; font-size: 0.8rem;">+ Ajouter</a>
        <?php } ?>
    </header>
    
    <?php if (!empty($data['events'])) { ?>
        <figure>
            <table class="striped">
                <thead>
                    <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Titre</th>
                        <th scope="col">Prize Pool</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($data['events'] as $event) { ?>
                        <tr>
                            <td><small>#<?= htmlspecialchars($event['event_id'] ?? ''); ?></small></td>
                            <td><strong><?= htmlspecialchars($event['title'] ?? ''); ?></strong></td>
                            <td><mark><?= htmlspecialchars($event['prize_pool'] ?? 'N/A'); ?></mark></td>
                        </tr>
                    <?php } ?>
                </tbody>
            </table>
        </figure>
    <?php } else { ?>
        <p><i>Aucun événement disponible.</i></p>
    <?php } ?>
</article>
