# VETSANA

Logiciel de cabinet vétérinaire pour Windows : agenda (glisser-déposer), salle d'attente,
patients, facturation, stock et rapports.

## Installer

Télécharger `VETSANA-Setup-x.y.z.exe` dans la dernière version :
https://github.com/joo579/vetsana/releases/latest

Windows peut afficher « Windows a protégé votre ordinateur » (programme non signé) :
cliquer sur « Informations complémentaires » puis « Exécuter quand même ».

## Mises à jour

Le programme installé vérifie au démarrage (puis toutes les 2 heures) s'il existe
une nouvelle version ici. Il la télécharge seul, puis propose
« Redémarrer pour la version… ». Les données du cabinet ne sont pas touchées.

Pour publier une nouvelle version : augmenter `version` dans `package.json`
(ex. 1.0.1), puis pousser l'étiquette correspondante (`v1.0.1`).
GitHub fabrique l'installateur et le publie automatiquement
(onglet **Actions**, puis **Releases**).

## Données

Enregistrées uniquement sur l'ordinateur : `%APPDATA%\VETSANA\vetsana-donnees.json`
(+ copie de secours `.bak`). Elles ne sont jamais envoyées sur GitHub.
