# Atelier

Appli web (PWA) de suivi de séances, installable sur iPhone via « Ajouter à l'écran d'accueil ».

- **Séances A, B et C** en full body à la salle, plus une séance **Maison** en bonus, avec supersets, chrono de repos automatique (bips et voix), budget de 45 minutes, variantes de repli mémorisées par club, suggestion de charge en double progression, détection des records.
- **Tutos animés** : un personnage original montre le mouvement au bon tempo, les muscles qui travaillent, la trajectoire et les repères clés, avec un encadré « Bien placé » (prise, coudes, pieds, dos, sécurité) pour chaque exercice.
- **Compléments** : suivi quotidien de la créatine, de la whey et des oméga-3.
- **Tabata** configurable (travail, repos, tours, blocs), mouvements au choix, annonces vocales.
- **Course** : sorties, allure, progression vers le semi-marathon.
- **Progrès** : régularité sur 12 semaines, volume de la semaine par muscle (comptage fractionné) face au volume prévu, records, tendance du poids sur 7 jours, export et import des données.
- **Photos privées** (onglet Progrès) : coffre photo chiffré, stocké uniquement sur l'appareil (IndexedDB), jamais envoyé en ligne ni dans l'app Photos. Chiffrement AES-GCM 256 bits par photo, clé maîtresse enveloppée par un code à 6 chiffres (PBKDF2-SHA256, 600 000 itérations) et, en option, par Face ID (passkey et extension WebAuthn PRF, iOS 18 et plus). Verrouillage dès que l'appli passe en arrière-plan ou après 3 minutes sans geste. Prise de vue avec calque de la photo précédente, retardateur, poses face, profil et dos, comparaison avant et après par curseur, sauvegarde chiffrée à part. Sans le code, les photos sont irrécupérables : c'est voulu.

Fichiers : `index.html` (styles et structure), `js/data.js` (exercices et programme), `js/figure.js` (personnage animé), `js/app.js` (logique), `sw.js` (hors ligne).
Polices : Unbounded et Manrope, licence SIL Open Font License (voir `fonts/`).
Les données restent dans le téléphone (localStorage). Exporte-les régulièrement depuis l'onglet Progrès.
