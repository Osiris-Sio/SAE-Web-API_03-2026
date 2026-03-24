<?php
// Affichage des messages de confirmation
if (isset($_SESSION['messages']['confirm']) && is_array($_SESSION['messages']['confirm'])) {
    foreach ($_SESSION['messages']['confirm'] as $message) {
?>
        <article style="background-color: #d1e7dd; color: #0f5132; margin-top: 20px;">
            <header style="background-color: transparent; border-bottom: none; display: flex; justify-content: space-between; align-items: center; padding-bottom: 0;">
                <strong>Succès</strong>
                <span class="closebtn" style="cursor: pointer;">&times;</span>
            </header>
            <?= $message; ?>
        </article>
    <?php
    }
    unset($_SESSION['messages']['confirm']);
}

// Affichage des messages d'erreur
if (isset($_SESSION['messages']['errors']) && is_array($_SESSION['messages']['errors'])) {
    foreach ($_SESSION['messages']['errors'] as $error) {
    ?>
        <article>
            <header>
                <strong>Erreur</strong>
                <span class="closebtn" style="cursor: pointer;">&times;</span>
            </header>
            <?= $error; ?>
        </article>
<?php
    }
    unset($_SESSION['messages']['errors']);
}
?>

<script>
// Récupère tous les éléments avec la classe "closebtn"
var closeButtons = document.getElementsByClassName("closebtn");
var i;

// Boucle sur tous les boutons de fermeture
for (i = 0; i < closeButtons.length; i++) {
    // Quand quelqu'un clique sur un bouton de fermeture
    closeButtons[i].onclick = function() {
        // Récupère le parent de <span class="closebtn"> (<article>)
        var div = this.parentElement.parentElement;

        // Règle l'opacité de la div à 0 (transparent)
        div.style.opacity = "0";
        div.style.transition = "opacity 0.6s ease";

        // Cache la div après 600ms (le temps que prend le fondu)
        setTimeout(function() {
            div.style.display = "none";
        }, 600);
    }
}
</script>
