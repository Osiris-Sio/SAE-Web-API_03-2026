<article>
    <header style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0;">Popularité des Agents</h2>
        <?php if ($data['is_admin']) { ?>
            <a href="index.php?action=add_agent" role="button" class="contrast outline" style="padding: 5px 15px; font-size: 0.8rem;">+ Ajouter</a>
        <?php } ?>
    </header>
    
    <?php if (!empty($data['agents'])) { ?>
        <div style="height: 300px; margin-bottom: 2rem;">
            <!-- On injecte le JSON dans data-agents et le JS le récupérera via Dataset -->
            <canvas id="agentChart" data-agents='<?= htmlspecialchars(json_encode($data['agents']), ENT_QUOTES, 'UTF-8'); ?>'></canvas>
        </div>
        <figure>
            <table>
                <thead>
                    <tr>
                        <th scope="col">Agent</th>
                        <th scope="col">Utilisation (%)</th>
                        <th scope="col">Status</th>
                        <?php if ($data['is_admin']) { ?><th scope="col">Actions</th><?php } ?>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($data['agents'] as $agent) { ?>
                        <tr>
                            <td><strong><?= htmlspecialchars($agent['agent_name'] ?? ''); ?></strong></td>
                            <td><?= htmlspecialchars($agent['total_utilization'] ?? '0'); ?>%</td>
                            <td>
                                <?php 
                                    $util = (float)($agent['total_utilization'] ?? 0);
                                    if ($util >= 50) echo '<mark class="ins">🔥 Meta</mark>';
                                    elseif ($util >= 20) echo '<mark>✓ Stable</mark>';
                                    else echo '<small>📉 Occasionnel</small>';
                                ?>
                            </td>
                            <?php if ($data['is_admin']) { ?>
                                <td style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                                    <a href="index.php?action=edit_agent&id=<?= urlencode($agent['agent_name']); ?>" title="Modifier" style="text-decoration: none;">✏️</a>
                                    <a href="index.php?action=delete_agent&id=<?= urlencode($agent['agent_name']); ?>" 
                                       onclick="return confirm('Supprimer cet agent ?')" title="Supprimer" style="text-decoration: none;">🗑️</a>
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
