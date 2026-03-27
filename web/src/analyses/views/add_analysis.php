<?php include(dirname(__FILE__) . '/../../inc/head.php'); ?>

    <main class="container">
        <header>
            <hgroup>
                <?php
                    $isEdit = strpos($data['current_view'], 'edit_') === 0;
                    $type = $isEdit ? str_replace('edit_', '', $data['current_view']) : str_replace('add_', '', $data['current_view']);
                    $typeLabels = [
                        'agent' => 'un Agent', 'map' => 'une Map', 'match' => 'un Match', 
                        'player' => 'un Joueur', 'event' => 'un Événement'
                    ];
                    
                    $title = ($isEdit ? "Modifier " : "Ajouter ") . ($typeLabels[$type] ?? 'une donnée');
                    $back_action = 'data_' . $type . 's';
                ?>
                <h1><?= $title; ?></h1>
                <p><?= $isEdit ? "Modifiez les informations ci-dessous" : "Veuillez remplir le formulaire ci-dessous"; ?></p>
            </hgroup>
        </header>

        <article>
            <form method="POST" action="index.php?action=<?= htmlspecialchars($data['current_view']); ?><?= isset($_GET['id']) ? '&id='.urlencode($_GET['id']) : ''; ?>">
                
                <!-- AGENTS -->
                <?php if ($type === 'agent') { ?>
                    <label for="agent_name">Nom de l'Agent</label>
                    <input type="text" id="agent_name" name="agent_name" placeholder="Ex: Jett" value="<?= htmlspecialchars($data['values']['agent_name'] ?? ''); ?>" required>
                    
                    <label for="total_utilization">Utilisation Totale (%)</label>
                    <input type="number" step="0.01" id="total_utilization" name="total_utilization" placeholder="Ex: 55.5" value="<?= htmlspecialchars($data['values']['total_utilization'] ?? ''); ?>" required>
                <?php } ?>

                <!-- MAPS -->
                <?php if ($type === 'map') { ?>
                    <label for="map_name">Nom de la Map</label>
                    <input type="text" id="map_name" name="map_name" placeholder="Ex: Ascent" value="<?= htmlspecialchars($data['values']['map_name'] ?? ''); ?>" required>
                    
                    <label for="times_played">Nombre de fois jouée</label>
                    <input type="number" id="times_played" name="times_played" placeholder="Ex: 120" value="<?= htmlspecialchars($data['values']['times_played'] ?? ''); ?>" required>

                    <label for="attack_win_percent">Victoire Attaque (%)</label>
                    <input type="text" id="attack_win_percent" name="attack_win_percent" placeholder="Ex: 52%" value="<?= htmlspecialchars($data['values']['attack_win_percent'] ?? ''); ?>" required>
                <?php } ?>

                <!-- MATCHS -->
                <?php if ($type === 'match') { ?>
                    <div>
                        <label for="event_id">Événement associé</label>
                        <select id="event_id" name="event_id" required>
                            <option value="" disabled selected>Choisir un événement...</option>
                            <?php foreach ($data['events'] as $event) { ?>
                                <option value="<?= $event['event_id']; ?>" <?= (isset($data['values']['event_id']) && $data['values']['event_id'] == $event['event_id']) ? 'selected' : ''; ?>>
                                    #<?= $event['event_id']; ?> - <?= htmlspecialchars($event['title']); ?>
                                </option>
                            <?php } ?>
                        </select>
                    </div>

                    <label for="match_title">Titre du Match (Tournoi)</label>
                    <input type="text" id="match_title" name="match_title" placeholder="Ex: VCT Champions Final" value="<?= htmlspecialchars($data['values']['match_title'] ?? ''); ?>" required>

                    <div class="grid">
                        <div>
                            <label for="team1">Équipe 1</label>
                            <input type="text" id="team1" name="team1" placeholder="Ex: Sentinels" value="<?= htmlspecialchars($data['values']['team1'] ?? ''); ?>" required>
                        </div>
                        <div>
                            <label for="team2">Équipe 2</label>
                            <input type="text" id="team2" name="team2" placeholder="Ex: Fnatic" value="<?= htmlspecialchars($data['values']['team2'] ?? ''); ?>" required>
                        </div>
                    </div>

                    <label for="score">Score</label>
                    <input type="text" id="score" name="score" placeholder="Ex: 2 - 1" value="<?= htmlspecialchars($data['values']['score'] ?? ''); ?>" required>

                    <label for="date_matches">Date du Match</label>
                    <input type="text" id="date_matches" name="date_matches" placeholder="Ex: 12 Jan 2024" value="<?= htmlspecialchars($data['values']['date_matches'] ?? ''); ?>" required>
                <?php } ?>

                <!-- JOUEURS -->
                <?php if ($type === 'player') { ?>
                    <label for="player">Nom du Joueur</label>
                    <input type="text" id="player" name="player" placeholder="Ex: TenZ" value="<?= htmlspecialchars($data['values']['player'] ?? ''); ?>" required>

                    <label for="team">Équipe</label>
                    <input type="text" id="team" name="team" placeholder="Ex: Sentinels" value="<?= htmlspecialchars($data['values']['team'] ?? ''); ?>" required>

                    <div class="grid">
                        <div>
                            <label for="rating">Rating</label>
                            <input type="number" step="0.01" id="rating" name="rating" placeholder="Ex: 1.25" value="<?= htmlspecialchars($data['values']['rating'] ?? ''); ?>" required>
                        </div>
                        <div>
                            <label for="acs">ACS</label>
                            <input type="number" id="acs" name="acs" placeholder="Ex: 250" value="<?= htmlspecialchars($data['values']['acs'] ?? ''); ?>" required>
                        </div>
                        <div>
                            <label for="kd_ratio">K/D Ratio</label>
                            <input type="number" step="0.01" id="kd_ratio" name="kd_ratio" placeholder="Ex: 1.15" value="<?= htmlspecialchars($data['values']['kd_ratio'] ?? ''); ?>" required>
                        </div>
                    </div>
                <?php } ?>

                <!-- ÉVÉNEMENTS -->
                <?php if ($type === 'event') { ?>
                    <label for="title">Titre de l'Événement</label>
                    <input type="text" id="title" name="title" placeholder="Ex: VCT Champions 2024" value="<?= htmlspecialchars($data['values']['title'] ?? ''); ?>" required>

                    <label for="subtitle">Sous-titre / Phase</label>
                    <input type="text" id="subtitle" name="subtitle" placeholder="Ex: Playoffs" value="<?= htmlspecialchars($data['values']['subtitle'] ?? ''); ?>">

                    <div class="grid">
                        <div>
                            <label for="dates">Dates</label>
                            <input type="text" id="dates" name="dates" placeholder="Ex: 1-15 Aug" value="<?= htmlspecialchars($data['values']['dates'] ?? ''); ?>">
                        </div>
                        <div>
                            <label for="prize_pool">Prize Pool</label>
                            <input type="text" id="prize_pool" name="prize_pool" placeholder="Ex: $2,250,000" value="<?= htmlspecialchars($data['values']['prize_pool'] ?? ''); ?>">
                        </div>
                    </div>

                    <label for="location">Lieu</label>
                    <input type="text" id="location" name="location" placeholder="Ex: Seoul, South Korea" value="<?= htmlspecialchars($data['values']['location'] ?? ''); ?>">

                    <label for="url">Lien HLTV / Liquipedia</label>
                    <input type="url" id="url" name="url" placeholder="https://..." value="<?= htmlspecialchars($data['values']['url'] ?? ''); ?>">
                <?php } ?>

                <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                    <a href="index.php?action=<?= htmlspecialchars($back_action); ?>" role="button" class="secondary" style="margin-bottom: 0; flex: 1;">Annuler</a>
                    <button type="submit" style="margin-bottom: 0; flex: 1;"><?= $isEdit ? "Enregistrer les modifications" : "Confirmer l'ajout"; ?></button>
                </div>
            </form>
        </article>
    </main>

    <?php include(dirname(__FILE__) . '/../../inc/footer.php'); ?>
