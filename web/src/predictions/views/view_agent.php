<article class="prediction-container">
    <header>
        <hgroup>
            <h2>🔮 L'Oracle des Agents</h2>
            <p>Analyse de viabilité basée sur les statistiques de pick rate et les performances des joueurs spécialisés.</p>
        </hgroup>
    </header>

    <form method="GET" action="index.php" class="grid">
        <input type="hidden" name="action" value="pred_agent">
        <select name="agent" required>
            <option value="" disabled <?= empty($data['current_agent']) ? 'selected' : ''; ?>>Choisir un Agent...</option>
            <?php foreach ($data['agents'] as $agent) { ?>
                <option value="<?= htmlspecialchars($agent['agent_name']); ?>" <?= ($data['current_agent'] === $agent['agent_name']) ? 'selected' : ''; ?>>
                    <?= htmlspecialchars($agent['agent_name']); ?>
                </option>
            <?php } ?>
        </select>
        <button type="submit">Consulter l'Oracle</button>
    </form>

    <div class="margin-top">
        <?php if ($data['prediction_agent'] && isset($data['prediction_agent']['agent'])) { 
            $pred = $data['prediction_agent'];
            $pickRate = (float)str_replace('%', '', $pred['pick_rate_global'] ?? '0');
        ?>
            <article>
                <header>
                    <hgroup>
                        <h1><?= htmlspecialchars($pred['agent']); ?></h1>
                        <p>Pick Rate Global : <strong><?= htmlspecialchars($pred['pick_rate_global'] ?? '0%'); ?></strong></p>
                    </hgroup>
                    <progress value="<?= $pickRate; ?>" max="100"></progress>
                </header>

                <div class="grid">
                    <div class="text-center">
                        <small>Rating Moyen</small>
                        <h3><?= $pred['stats_joueurs_specialises']['rating_moyen'] ?? 'N/A'; ?></h3>
                    </div>
                    <div class="text-center">
                        <small>ACS Moyen</small>
                        <h3><?= $pred['stats_joueurs_specialises']['acs_moyen'] ?? 'N/A'; ?></h3>
                    </div>
                </div>

                <footer style="font-style: italic; background: rgba(var(--pico-primary-rgb), 0.05); padding: 1rem;">
                    💡 Recommandation : <strong>"<?= htmlspecialchars($pred['prediction']['recommandation'] ?? 'Analyse indisponible.'); ?>"</strong>
                </footer>
            </article>

            <?php if (!empty($pred['top_joueurs'])) { ?>
                <article>
                    <header>Top Experts</header>
                    <table class="striped">
                        <thead><tr><th>Joueur</th><th>Équipe</th><th>Rating</th><th class="text-right">ACS</th></tr></thead>
                        <tbody>
                            <?php foreach (array_slice($pred['top_joueurs'], 0, 5) as $pj) { ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($pj['pseudo']); ?></strong></td>
                                    <td><?= htmlspecialchars($pj['equipe']); ?></td>
                                    <td><?= htmlspecialchars($pj['rating']); ?></td>
                                    <td class="text-right"><?= htmlspecialchars($pj['acs']); ?></td>
                                </tr>
                            <?php } ?>
                        </tbody>
                    </table>
                </article>
            <?php } ?>
        <?php } elseif ($data['current_agent']) { ?>
            <p class="text-center">🚫 Données insuffisantes pour cet agent.</p>
        <?php } ?>
    </div>
</article>
