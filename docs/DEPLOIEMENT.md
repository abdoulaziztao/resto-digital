# Déployer le site (front)

Le site est un seul projet : vitrine, tableau de bord du restaurant et pages client (QR codes).

## 1. Hébergement (Netlify)
1. Netlify → *Add new site* → *Import from Git* → choisir ce dépôt et la branche à publier.
2. La construction est déjà décrite dans `netlify.toml` (commande, dossier `dist`, Node 22, redirection SPA).
3. *Site configuration → Environment variables* :

| Variable | Valeur | Obligatoire |
|---|---|---|
| `VITE_API_URL` | `https://backend-oh9m.onrender.com` | oui |
| `VITE_PUBLIC_URL` | l'adresse publique du site, ex. `https://resto.exemple.com` (écrite dans les QR codes) | oui en production |
| `VITE_SUPPORT_WHATSAPP` | numéro avec indicatif, chiffres seulement : `22670000000` | non |
| `VITE_SUPPORT_EMAIL` | email de contact | non |

Ces variables sont lues **à la construction** : après les avoir changées, relancer un déploiement.

## 2. Backend (Render) — à régler une fois l'adresse du site connue
- `APP_ALLOWEDORIGINS` = adresse du site (sans slash final). Sert au REST **et** au WebSocket.
- `APP_FRONTENDURL` = adresse du site : les liens des emails (vérification, mot de passe oublié) en sont construits.
- `APP_PUBLICBASEURL` = `https://backend-oh9m.onrender.com` : adresse des images envoyées.
- `server.forward-headers-strategy=framework` : sans lui, Render voit l'adresse du proxy et non celle du client, donc les limites par IP (connexion, commandes) sont partagées entre tous.
- Le backend doit exposer l'en-tête `Retry-After` (CORS `exposedHeaders`) pour que le compte à rebours soit exact.

## 3. Vérifier après le déploiement
1. Ouvrir le site, se connecter avec un compte de test.
2. Tables → imprimer un QR : l'adresse affichée ne doit **pas** être `localhost` (sinon `VITE_PUBLIC_URL` manque).
3. Scanner le QR avec un téléphone, passer une commande, la voir arriver en direct dans *Commandes*.
4. Le premier appel peut prendre ~50 s si Render (offre gratuite) était endormi.

## Avant les vrais restaurants
Voir la liste « avant le lancement » : vrai service d'email, stockage externe des images (le disque de Render est éphémère), fermeture de Swagger et du WebSocket public, suppression du compte démo.

## Lenteur au premier chargement (hébergement gratuit)

Sur l'offre gratuite de Render, le serveur s'endort après environ 15 minutes sans visite : la première requête met alors de 30 secondes à une minute (démarrage à froid). Neon (base de données) se met aussi en veille et ajoute une à deux secondes.

- Pour vérifier : `curl -s -o /dev/null -w "%{time_total}\n" https://<ton-backend>/api/plans`, lancé deux fois de suite. Si la première est très longue et la seconde rapide, c'est le démarrage à froid, pas le code ni la base.
- Gratuit : un moniteur (UptimeRobot, cron-job.org) qui appelle `/api/plans` toutes les 5 minutes garde le serveur éveillé.
- Définitif : une offre Render payante (le serveur ne s'endort plus), à prévoir avant les vrais restaurants : un restaurant ne peut pas attendre une minute pour voir une commande.
- Côté interface : une barre de chargement apparaît en haut après 0,4 s, et un message prévient si le serveur met plus de 5 s à répondre.
