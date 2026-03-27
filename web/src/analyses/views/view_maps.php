<article>
    <header style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0;">Cartes (Maps)</h2>
        <?php if ($data['is_admin']) { ?>
            <a href="index.php?action=add_map" role="button" class="contrast outline" style="padding: 5px 15px; font-size: 0.8rem;">+ Ajouter</a>
        <?php } ?>
    </header>
    
    <?php if (!empty($data['maps'])) { ?>
        <div style="height: 300px; margin-bottom: 2rem;">
            <canvas id="mapChart" data-maps='<?= htmlspecialchars(json_encode($data['maps']), ENT_QUOTES, 'UTF-8'); ?>'></canvas>
        </div>
        <figure>
            <table class="striped">
                <thead>
                    <tr>
                        <th scope="col">Carte</th>
                        <th scope="col">Jouée</th>
                        <th scope="col">Vict. Attaque</th>
                        <th scope="col">Vict. Défense</th>
                        <?php if ($data['is_admin']) { ?><th scope="col">Actions</th><?php } ?>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($data['maps'] as $map) { ?>
                        <tr>
                            <td><strong><?= htmlspecialchars($map['map_name'] ?? ''); ?></strong></td>
                            <td><?= htmlspecialchars($map['times_played'] ?? 0); ?></td>
                            <td class="stat-win-attack"><?= htmlspecialchars(trim($map['attack_win_percent'] ?? '0', '%')) . '%'; ?></td>
                            <td class="stat-win-defense"><?= htmlspecialchars(trim($map['defense_win_percent'] ?? '0', '%')) . '%'; ?></td>
                            <?php if ($data['is_admin']) { ?>
                                <td style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                                    <a href="index.php?action=edit_map&id=<?= urlencode($map['map_name']); ?>" title="Modifier" style="text-decoration: none;">✏️</a>
                                    <a href="index.php?action=delete_map&id=<?= urlencode($map['map_name']); ?>" 
                                       onclick="return confirm('Supprimer cette carte ?')" title="Supprimer" style="text-decoration: none;">🗑️</a>
                                </td>
                            <?php } ?>
                        </tr>
                    <?php } ?>
                </tbody>
            </table>
        </figure>
    <?php } else { ?>
        <p><i>Aucune donnée disponible.</i></p>
    <?php } ?>
</article>
