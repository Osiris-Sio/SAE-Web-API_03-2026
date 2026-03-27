***Fichier d'explications des fonctions/trigger que l'on aura créer en SQL*** 

## 1. La fonction de calcul du K/D ratio en temps réel
**Cette fonction va recalculer le total des kills et des deaths pour le joueur concerné et mettre à jour sa fiche globale.**
Calcul : 
K/D global = K(historique) + K(nouveau match) / D(historique) + D(nouveau match) 

Le K/D ratio est le nombre de joueurs tués/nombre de mort en moyenne sur une partie 
Cela permet de montrer qu'un joueur à été meilleur ou moins bon en fonction de si son K/D à augmenter ou baisser suite à l'insertion d'un nouveau match

## 2. La fonction de calcul du pourcentage de chance de gagner en 1v1 entre deux joueurs 
**Cette fonction va déterminer qui a statistiquement le plus de chances de remporter un duel en face-à-face.**
ACS: impact moyen par round 

Calcul :
1. Score de Puissance (P) = (ACS x 0.4) + (KD x 60)
2. Probabilité Joueur A = P(A) / P(A) + P(B) x 100
3. Probabilité Joueur B = 100 - Probabilité Joueur A