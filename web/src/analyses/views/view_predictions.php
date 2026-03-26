<article class="prediction-container">
    <header>
        <hgroup>
            <h2>Simulateur d'IA ValOracle</h2>
            <p>Saisissez le nom d'un agent pour prédire ses performances futures basées sur les données actuelles.</p>
        </hgroup>
    </header>

    <!-- Formulaire de recherche amélioré -->
    <form method="GET" action="index.php" class="grid">
        <input type="hidden" name="action" value="data_predictions">
        <div style="display: flex; gap: 0.5rem; width: 100%;">
            <input type="text" 
                   name="agent" 
                   placeholder="Nom de l'agent (ex: Jett, Sage, Viper...)" 
                   value="<?= htmlspecialchars($data['current_agent'] ?? ''); ?>" 
                   required
                   style="flex: 3; margin-bottom: 0;">
            <button type="submit" style="flex: 1; margin-bottom: 0;">Calculer</button>
        </div>
    </form>

    <div class="prediction-results" style="margin-top: 2rem;">
        <?php if ($data['prediction'] && isset($data['prediction']['agent'])) { ?>
            <!-- Carte de résultat Premium -->
            <div class="prediction-card-v2" style="border: 2px solid var(--pico-primary); border-radius: 12px; padding: 2rem; background: var(--pico-card-background-color); box-shadow: 0 8px 24px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                    <div>
                        <span style="text-transform: uppercase; font-size: 0.8rem; letter-spacing: 1px; color: var(--pico-primary);">Résultat de l'analyse</span>
                        <h3 style="margin: 0; font-size: 2.5rem;"><?= htmlspecialchars($data['prediction']['agent']); ?></h3>
                    </div>
                    <?php 
                        $perf = (float)($data['prediction']['predictedPerformance'] ?? 0);
                        $perfClass = $perf >= 80 ? 'ins' : ($perf >= 50 ? 'secondary' : 'del');
                    ?>
                    <div style="text-align: right;">
                        <span style="font-size: 0.9rem; opacity: 0.7;">Score Prédit</span>
                        <div style="font-size: 2rem; font-weight: bold; color: var(--pico-<?= $perfClass ?>-color);">
                            <?= htmlspecialchars($data['prediction']['predictedPerformance'] ?? 'N/A'); ?>/100
                        </div>
                    </div>
                </div>

                <!-- Barre de fiabilité -->
                <div style="margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem;">
                        <span>Indice de confiance du modèle</span>
                        <strong><?= htmlspecialchars($data['prediction']['modelAccuracy'] ?? '0'); ?>%</strong>
                    </div>
                    <progress value="<?= (int)($data['prediction']['modelAccuracy'] ?? 0); ?>" max="100"></progress>
                </div>

                <div style="background: rgba(0,0,0,0.05); padding: 1rem; border-radius: 8px; border-left: 4px solid var(--pico-primary);">
                    <h4 style="font-size: 1rem; margin-bottom: 0.5rem;">💡 Analyse de l'Oracle :</h4>
                    <p style="margin: 0; font-style: italic; font-size: 0.95rem;">
                        "<?= htmlspecialchars($data['prediction']['explanation'] ?? 'Aucune analyse détaillée disponible.'); ?>"
                    </p>
                </div>
            </div>
        <?php } elseif (!empty($data['current_agent'])) { ?>
            <!-- Erreur ou agent introuvable -->
            <div style="text-align: center; padding: 3rem; border: 1px dashed var(--pico-muted-color); border-radius: 12px;">
                <p style="font-size: 1.2rem;">🚫 Désolé, l'Oracle n'a pas assez de données pour l'agent "<strong><?= htmlspecialchars($data['current_agent']); ?></strong>".</p>
                <a href="index.php?action=data_predictions" class="secondary outline">Essayer un autre agent</a>
            </div>
        <?php } else { ?>
            <!-- État vide / Welcome -->
            <div style="text-align: center; padding: 3rem; background: rgba(0,0,0,0.02); border-radius: 12px;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🔮</div>
                <h3>Prêt à voir le futur ?</h3>
                <p>Sélectionnez un agent pour obtenir une estimation de sa viabilité dans la meta actuelle.</p>
                <div style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; margin-top: 1rem;">
                   <small>Suggestions : </small>
                   <a href="index.php?action=data_predictions&agent=Jett" style="font-size: 0.8rem; padding: 2px 8px; border: 1px solid #ccc; border-radius: 20px; text-decoration: none;">Jett</a>
                   <a href="index.php?action=data_predictions&agent=Sage" style="font-size: 0.8rem; padding: 2px 8px; border: 1px solid #ccc; border-radius: 20px; text-decoration: none;">Sage</a>
                   <a href="index.php?action=data_predictions&agent=Viper" style="font-size: 0.8rem; padding: 2px 8px; border: 1px solid #ccc; border-radius: 20px; text-decoration: none;">Viper</a>
                </div>
            </div>
        <?php } ?>
    </div>
</article>
