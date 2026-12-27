# Resto Digital : feuille de route après le premier déploiement

Dernière mise à jour : 10 décembre 2026

À lire quand on reprend le travail après la phase front. Chaque point est une case à cocher : on choisit ensemble ce qu'on fait, ce qu'on repousse et ce qu'on abandonne.

---

## 0. Où on en est

- Backend Spring Boot / Kotlin déployé sur **Render** : `https://backend-oh9m.onrender.com`
- Base PostgreSQL sur **Neon** (données de test seulement)
- Code sur GitLab (dépôt à garder **privé**)
- Profil `prod` actif sur Render (fixé par le `Dockerfile`), profil `dev` en local
- `ddl-auto=update` et `spring.flyway.enabled=false` en prod pour l'instant (provisoire)
- Vérification d'email **désactivée** (`app.email-verification.required=false`) et emails en mode console
- Facturation **désactivée** (`app.billing.enabled=false`) : aucun restaurant n'est bloqué
- Swagger et WebSocket **publics** (le temps que le front travaille)

### Règles de séparation à ne pas oublier
- Poste local : profil `dev`, base `localhost`. **Ne plus lancer l'application locale avec le profil `prod` ni avec les variables `DB_*`** : ça écrit dans Neon.
- Render : profil `prod`, base Neon, variables saisies dans l'interface Render.
- Bruno : deux environnements (`local` et `render`) avec une variable `baseUrl`.
- Un `git push` sur la branche surveillée par Render redéploie automatiquement. Travailler sur une autre branche (`dev`) pour tout ce qui est risqué.

---

## 1. Pendant que le front travaille

Le plan gratuit a des limites. À savoir et à rappeler au front.

- [ ] Le premier appel après environ 15 minutes d'inactivité prend **30 à 50 secondes** (Render s'endort), plus quelques secondes pour réveiller Neon.
- [ ] Les **images uploadées sont perdues** à chaque redéploiement ou redémarrage (disque temporaire). Le front ne doit pas compter dessus pour ses tests de menu.
- [ ] Mettre à jour `APP_ALLOWED_ORIGINS` dans Render dès que le front a son adresse (séparer par des virgules, sans espace, sans slash final).
- [ ] Mettre à jour `APP_FRONTEND_URL` quand le front est en ligne.
- [ ] Vérifier que `APP_PUBLIC_BASE_URL` vaut bien `https://backend-oh9m.onrender.com`.
- [ ] Envoyer au front : l'adresse de l'API, le lien Swagger (`/swagger-ui.html`), le fichier `/v3/api-docs`, les règles du WebSocket (jeton dans l'en-tête `CONNECT`, canaux `/topic/restaurants/{id}/orders` et `/calls`).
- [ ] Quand le front signale une erreur : regarder d'abord l'onglet **Logs** de Render.
- [ ] Données de test dans Neon : nettoyer de temps en temps (`TRUNCATE restaurant CASCADE;` dans le SQL Editor de Neon, **jamais** une fois de vrais restaurants inscrits). Le SUPER_ADMIN est recréé au redémarrage.

---

## 2. Vérifications techniques restantes

- [ ] `PlatformTest` : le login SUPER_ADMIN passe. Dans `SecurityConfig`, `/api/platform/auth/**` en `permitAll` doit être placé **avant** `/api/platform/**` en `hasRole("SUPER_ADMIN")`.
- [ ] Un reset de mot de passe invalide l'ancien JWT.
- [ ] Les liens d'email (vérification, reset) ne fonctionnent **qu'une seule fois**.
- [ ] Un employé désactivé est déconnecté du WebSocket en moins de 30 secondes.
- [ ] Une origine WebSocket étrangère est refusée.
- [ ] `./gradlew test` entièrement vert.
- [ ] Le `Dockerfile` : s'il y a un `-plain.jar` dans `build/libs`, ajouter `tasks.jar { enabled = false }` dans `build.gradle.kts`.
- [ ] Vérifier que `DevDataSeeder` a bien `@Profile("dev")`.

---

## 3. Obligatoire avant le premier vrai restaurant

### 3.1 Base de données
- [ ] **Flyway** : générer `V1__init.sql` depuis une base **vide**.
  1. `createdb resto_baseline`
  2. Lancer l'application en local sur cette base avec `ddl-auto=create` et `spring.flyway.enabled=false`
  3. `pg_dump --schema-only --no-owner --no-privileges resto_baseline > V1__init.sql`
  4. Placer le fichier dans `src/main/resources/db/migration/V1__init.sql`
  5. En prod : `ddl-auto=validate` et `spring.flyway.enabled=true`
  6. Sur Neon, repartir d'une base vide (ou faire un baseline) puisque les tables existent déjà
  - Dépendances : `spring-boot-starter-flyway` et `flyway-database-postgresql`
  - Chaque changement d'entité devient ensuite un nouveau fichier `V2__...sql`, `V3__...sql`
- [ ] **Sauvegardes** : plan Neon avec restauration dans le temps, ou export régulier (`pg_dump`) stocké ailleurs. Tester une restauration au moins une fois.
- [ ] **Index** sur les colonnes les plus interrogées (`restaurant_id`, `status`, `created_at` des commandes) quand le volume augmente.

### 3.2 Configuration de production (`application-prod.properties`)
- [ ] Tous les secrets en variables d'environnement : base, `APP_JWT_SECRET` (au moins 64 caractères, différent de la clé de dev), `APP_SUPERADMIN_EMAIL`, `APP_SUPERADMIN_PASSWORD`, code d'accès SUPER_ADMIN, mot de passe du service d'email.
- [ ] Swagger fermé :
  ```
  springdoc.api-docs.enabled=false
  springdoc.swagger-ui.enabled=false
  ```
- [ ] `app.allowed-origins` limité à l'adresse réelle du front.
- [ ] `app.rate-limit.enabled=true`
- [ ] `app.email-verification.required=true`
- [ ] `spring.jpa.show-sql=false`
- [ ] `app.billing.enabled=true` quand tu veux que l'essai et le blocage s'appliquent vraiment.
- [ ] Un mot de passe SUPER_ADMIN **fort et unique**, rangé dans un gestionnaire de mots de passe.

### 3.3 Images
- [ ] **Stockage externe** : une implémentation de `ImageStorage` pour Cloudinary, Cloudflare R2 ou Supabase Storage (à la place de `LocalImageStorage`).
- [ ] Mettre à jour les URL publiques des images (`app.public-base-url` ou l'URL du stockage).
- [ ] Garder la limite de 2 Mo, la détection du vrai type (JPEG/PNG) et le redimensionnement à 1280 px.

### 3.4 Emails
- [ ] **Vrai fournisseur** (Brevo ou Resend) avec **ton domaine vérifié** (SPF, DKIM) sinon les messages partent en spam.
- [ ] `app.mail.provider` en conséquence et `app.mail.from` avec une vraie adresse (aujourd'hui `no-reply@ton-domaine.com`).
- [ ] Remettre `app.email-verification.required=true`.
- [ ] Tester : inscription, vérification, mot de passe oublié, réinitialisation.

### 3.5 Sécurité
- [ ] **IP réelle du client** derrière l'hébergeur. Sans ça, tous les clients ont la même IP aux yeux de l'application, donc la limitation de débit et le blocage des connexions touchent tout le monde ensemble. Vérifier `request.remoteAddr` dans un log, puis régler `server.forward-headers-strategy=framework` (ou selon la documentation de l'hébergeur). Ne jamais lire `X-Forwarded-For` à la main.
- [ ] **WebSocket** : couper aussi les connexions quand le restaurant est suspendu ou son abonnement expiré. Aujourd'hui, `isAllowed` ne vérifie que `AppUser.active`. Le HTTP est déjà bloqué par `SubscriptionFilter`, mais pas les sockets déjà ouvertes. Cette vérification se fait dans le code du service, parce que l'état de l'abonnement est calculé à partir de dates.
- [ ] Restreindre ou fermer l'accès public au WebSocket si possible.
- [ ] **Journal des actions sensibles** : qui a modifié un prix, désactivé un employé, activé un abonnement, suspendu un restaurant, et quand.
- [ ] **Git** : dépôt privé, aucun secret dedans (vérifier `application.properties` et l'historique). Ajouter `.env` au `.gitignore`.
- [ ] Revoir les règles CORS : pas de `*`, uniquement les adresses du front.
- [ ] Passer en revue les réponses d'erreur : aucun détail interne (traces, noms de tables) renvoyé au client.
- [ ] Vérifier que les mots de passe ne sont jamais écrits dans les logs.

### 3.6 Hébergement
- [ ] **Plan payant** qui ne s'endort pas (Render ou autre), avec HTTPS et un **nom de domaine** à toi.
- [ ] Surveiller le service : alerte si l'API ne répond plus (UptimeRobot, Better Stack ou équivalent).
- [ ] Logs conservés et consultables.
- [ ] Prévoir la montée en charge de Neon (plan supérieur) quand il y a de vrais restaurants.

### 3.7 Juridique et commercial
- [ ] **Conditions d'utilisation et politique de confidentialité**, à avoir **avant le premier vrai restaurant** : tu stockes des noms de clients et des données de commerces.
- [ ] Texte d'inscription : le restaurateur accepte les conditions à l'inscription.
- [ ] Décider du prix de l'abonnement, de la durée de l'essai (30 jours aujourd'hui) et du processus de paiement manuel (Orange Money, Moov, espèces) avec la référence unique.

### 3.8 Pilote
- [ ] **Un restaurant pilote réel** pendant quelques semaines, avec `app.billing.enabled=true` pour voir l'essai, la période de grâce et le blocage (402) fonctionner.
- [ ] Tester en vrai : impression ou affichage cuisine, son de nouvelle commande, connexion instable (3G), téléphone bas de gamme.
- [ ] Recueillir les retours du restaurateur et des clients avant de signer d'autres restaurants.

---

## 4. Repoussé, à reprendre ensuite

- [ ] **Parrainage** (code de parrainage, avantage pour les deux restaurants).
- [ ] **Statistiques de l'ADMIN** (ventes par jour, plats les plus commandés, heures de pointe).
- [ ] **Accès support du SUPER_ADMIN** : consultation en lecture seule, autorisée par le restaurateur, avec journal.
- [ ] **Tests des nouvelles fonctions** : abonnements, plats, tables, `/me`, suivi de commande, images, limites, emails, WebSocket.
- [ ] **Documentation Swagger** (`@Tag`, `@Operation`) et `docs/API.md`.
- [ ] Rôles plus fins pour le personnel (cuisine, caisse, serveur) si le besoin apparaît.
- [ ] Export des commandes (CSV) pour la comptabilité du restaurateur.
- [ ] Tableau de bord SUPER_ADMIN plus complet (restaurants actifs, essais qui expirent, revenus).
- [ ] Relances automatiques avant la fin de l'essai (email).

---

## 5. Plus tard

- [ ] **Paiement automatique** par mobile money (CinetPay ou PayDunya) : pour l'abonnement du restaurant, puis éventuellement pour les commandes.
- [ ] **Stock des plats** (indisponible quand épuisé).
- [ ] **Répartition de l'addition** entre convives (le champ `guestName` existe déjà) et suivi de qui a payé quoi.
- [ ] **Réservation de table**.
- [ ] **Refresh token** et déconnexion côté serveur.
- [ ] Application ou notifications push pour le personnel.
- [ ] Plusieurs langues (français, mooré, dioula, anglais) pour le menu client.
- [ ] Plusieurs établissements par restaurateur (chaînes).
- [ ] Mode hors connexion pour le tableau de bord quand le réseau coupe.
- [ ] Intégration d'une imprimante de tickets.

---

## 6. Rappels pratiques

- Après chaque changement de variable dans Render, il redéploie automatiquement.
- Une variable d'environnement mal nommée est **ignorée sans erreur** : `APP_ALLOWED_ORIGINS` correspond à `app.allowed-origins`, et le nom doit correspondre exactement à ce que lit le code.
- Les propriétés qui commencent par `app.` sont les nôtres (lues par le code). Celles qui commencent par `spring.` ou `springdoc.` viennent des bibliothèques.
- `app.billing.enabled` règle l'application des règles d'abonnement (essai, grâce, blocage), pas un paiement en ligne. Le paiement est manuel pour la V1.
- Ne jamais coller de mot de passe, de clé JWT ou d'URL de base de données avec identifiants dans un chat, un ticket ou un fichier poussé sur Git.
