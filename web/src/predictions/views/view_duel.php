<article class="prediction-container">
    <header>
        <hgroup>
            <h2>⚔️ Simulateur de Duel 1v1</h2>
            <p>Prédisez l'issue d'une confrontation directe entre deux joueurs basée sur leurs performances historiques.</p>
        </hgroup>
    </header>

    <form method="GET" action="index.php" class="grid">
        <input type="hidden" name="action" value="pred_duel">
        
        <select name="player_a" required>
            <option value="" disabled <?= empty($data['player_a']) ? 'selected' : ''; ?>>Joueur A...</option>
            <?php foreach ($data['players'] as $p) { ?>
                <option value="<?= htmlspecialchars($p['player']); ?>" <?= ($data['player_a'] === $p['player']) ? 'selected' : ''; ?>>
                    <?= htmlspecialchars($p['player']); ?> (<?= htmlspecialchars($p['team']); ?>)
                </option>
            <?php } ?>
        </select>

        <div class="duel-vs-divider">VS</div>

        <select name="player_b" required>
            <option value="" disabled <?= empty($data['player_b']) ? 'selected' : ''; ?>>Joueur B...</option>
            <?php foreach ($data['players'] as $p) { ?>
                <option value="<?= htmlspecialchars($p['player']); ?>" <?= ($data['player_b'] === $p['player']) ? 'selected' : ''; ?>>
                    <?= htmlspecialchars($p['player']); ?> (<?= htmlspecialchars($p['team']); ?>)
                </option>
            <?php } ?>
        </select>

        <button type="submit" class="contrast duel-submit">Lancer la Simulation</button>
    </form>

    <div class="margin-top">
        <?php if ($data['prediction_duel']) { 
            $pred = $data['prediction_duel'];
            $probA = (float)str_replace('%', '', $pred['probabilites'][$pred['player_a']] ?? '0');
            $probB = (float)str_replace('%', '', $pred['probabilites'][$pred['player_b']] ?? '0');
        ?>
            <div class="grid">
                <!-- JOUEUR A -->
                <article class="player-card <?= ($pred['gagnant_predit'] === $pred['player_a']) ? 'winner' : ''; ?>">
                    <small>Joueur A</small>
                    <h2><?= htmlspecialchars($pred['player_a']); ?></h2>
                    <div class="player-prob"><?= $probA; ?>%</div>
                    <?php if ($pred['gagnant_predit'] === $pred['player_a']) { ?>
                        <mark>Favori</mark>
                    <?php } ?>
                </article>

                <!-- JOUEUR B -->
                <article class="player-card <?= ($pred['gagnant_predit'] === $pred['player_b']) ? 'winner' : ''; ?>">
                    <small>Joueur B</small>
                    <h2><?= htmlspecialchars($pred['player_b']); ?></h2>
                    <div class="player-prob"><?= $probB; ?>%</div>
                    <?php if ($pred['gagnant_predit'] === $pred['player_b']) { ?>
                        <mark>Favori</mark>
                    <?php } ?>
                </article>
            </div>

            <!-- Résumé du Duel -->
            <article class="text-center article-subtle">
                <header>Verdict</header>
                <p class="large-text">
                    <?php if ($pred['egalite']) { ?>
                        🤝 Duel extrêmement serré, issue imprévisible !
                    <?php } else { ?>
                        🚀 <strong><?= htmlspecialchars($pred['gagnant_predit']); ?></strong> a un avantage statistique.
                    <?php } ?>
                </p>
            </article>

        <?php } elseif ($data['player_a'] || $data['player_b']) { ?>
            <p class="text-center">🚫 Impossible de simuler le duel. Vérifiez vos sélections.</p>
        <?php } ?>
    </div>
</article>
