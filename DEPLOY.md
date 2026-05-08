# Guide de Deploiement - La Brulerie

## Checklist pre-deploiement (CRITIQUE)

Avant tout deploiement prod, valider que ces secrets ne sont **jamais** des
placeholders ni les valeurs commitees en `.env` :

- [ ] `JWT_PASSPHRASE` — regenerer avec `openssl rand -base64 32`. Doit matcher
      le passphrase utilise pour generer `config/jwt/private.pem`. **Une desync
      casse 100% des tokens (500 silencieux).**
- [ ] `APP_SECRET` — `openssl rand -hex 32`.
- [ ] `STRIPE_SECRET_KEY` — `sk_live_...` (depuis Stripe Dashboard > API Keys).
- [ ] `STRIPE_WEBHOOK_SECRET` — `whsec_...` (depuis Stripe Dashboard > Webhooks > Signing secret).
- [ ] `MEILI_MASTER_KEY` — `openssl rand -hex 32`.
- [ ] `MINIO_ROOT_PASSWORD` — `openssl rand -base64 32`.
- [ ] `DB_PASSWORD`, `REDIS_PASSWORD` — strong randoms.
- [ ] `CAISSE_API_TOKEN` — recuperer aupres de Yannick (POS dev).
- [ ] `CAISSE_API_URL` — endpoint reel de la caisse, pas `caisse.local`.
- [ ] `CAISSE_STOCK_FALLBACK=unavailable` — defensif en prod (vs `available` en dev).
- [ ] `CORS_ALLOW_ORIGIN` — restreindre au domaine prod (`^https://(www\.)?spireat\.fr$`).
- [ ] `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — depuis Google Cloud Console.

Le script `./deploy.sh --check` valide automatiquement les formats (regex sur
DOMAIN, ACME_EMAIL, STRIPE_*) et bloque le deploiement si un placeholder
subsiste.

---

## Prerequis sur votre VPS OVH

- Ubuntu 22.04 LTS (ou Debian 11+)
- Minimum 2 Go RAM, 20 Go disque
- Docker et Docker Compose installes
- Un sous-domaine configure (ex: `labrulerie.votredomaine.com`)

---

## Etape 1: Installation de Docker sur le VPS

```bash
# Connexion SSH au VPS
ssh root@VOTRE_IP_VPS

# Mise a jour du systeme
apt update && apt upgrade -y

# Installation des dependances
apt install -y ca-certificates curl gnupg lsb-release

# Ajout de la cle GPG Docker
mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Ajout du repository Docker
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Installation de Docker
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Verification
docker --version
docker compose version
```

---

## Etape 2: Configuration DNS

Chez votre registrar ou sur OVH, ajoutez ces enregistrements DNS:

| Type | Nom | Valeur |
|------|-----|--------|
| A | labrulerie | VOTRE_IP_VPS |
| A | api.labrulerie | VOTRE_IP_VPS |
| A | www.labrulerie | VOTRE_IP_VPS |
| A | traefik.labrulerie (optionnel) | VOTRE_IP_VPS |

Attendez la propagation DNS (quelques minutes a quelques heures).

---

## Etape 3: Deploiement du projet

```bash
# Creer le repertoire du projet
mkdir -p /var/www/labrulerie
cd /var/www/labrulerie

# Cloner le projet (ou transferer les fichiers via scp/rsync)
git clone VOTRE_REPO .
# OU
# scp -r ./claude-coffee/* root@VOTRE_IP_VPS:/var/www/labrulerie/
```

---

## Etape 4: Configuration des variables d'environnement

```bash
# Copier le fichier exemple
cp .env.prod.example .env.prod

# Editer le fichier
nano .env.prod
```

Remplissez toutes les valeurs:

```bash
# Votre domaine
DOMAIN=labrulerie.votredomaine.com
ACME_EMAIL=votre@email.com

# Base de donnees - utilisez des mots de passe forts!
DB_NAME=labrulerie
DB_USER=labrulerie_user
DB_PASSWORD=$(openssl rand -base64 32)

# Redis
REDIS_PASSWORD=$(openssl rand -base64 32)

# Symfony secret
APP_SECRET=$(openssl rand -hex 32)

# Stripe (depuis votre dashboard Stripe)
STRIPE_PUBLIC_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Traefik auth (optionnel)
# Generer avec: echo $(htpasswd -nB admin MOT_DE_PASSE) | sed -e 's/\$/\$\$/g'
TRAEFIK_AUTH=admin:$$2y$$...
```

---

## Etape 5: Premiere installation du backend Symfony

```bash
# Installer les dependances Composer
cd /var/www/labrulerie/backend
docker run --rm -v $(pwd):/app -w /app composer:2 install --no-dev --optimize-autoloader

# Retour a la racine
cd /var/www/labrulerie
```

---

## Etape 6: Lancement des conteneurs

```bash
# Charger les variables d'environnement
set -a; source .env.prod; set +a

# Construire et lancer les conteneurs
docker compose -f docker-compose.prod.yml up -d --build

# Verifier que tous les conteneurs sont UP
docker compose -f docker-compose.prod.yml ps
```

---

## Etape 7: Initialisation de la base de donnees

```bash
# Executer les migrations Symfony
docker compose -f docker-compose.prod.yml exec php php bin/console doctrine:migrations:migrate --no-interaction

# Vider le cache Symfony
docker compose -f docker-compose.prod.yml exec php php bin/console cache:clear --env=prod
docker compose -f docker-compose.prod.yml exec php php bin/console cache:warmup --env=prod
```

---

## Etape 8: Configuration du Webhook Stripe

1. Allez sur https://dashboard.stripe.com/webhooks
2. Cliquez "Ajouter un endpoint"
3. URL: `https://api.labrulerie.votredomaine.com/api/webhook/stripe`
4. Evenements a ecouter:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copiez le "Signing secret" dans votre `.env.prod` (STRIPE_WEBHOOK_SECRET)
6. Relancez les conteneurs:
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   ```

---

## Etape 9: Verification

Testez les URLs:
- Frontend: https://labrulerie.votredomaine.com
- API: https://api.labrulerie.votredomaine.com/api/products
- Traefik Dashboard (si configure): https://traefik.labrulerie.votredomaine.com

---

## Commandes utiles

```bash
# Voir les logs
docker compose -f docker-compose.prod.yml logs -f

# Logs d'un service specifique
docker compose -f docker-compose.prod.yml logs -f frontend
docker compose -f docker-compose.prod.yml logs -f php
docker compose -f docker-compose.prod.yml logs -f nginx

# Redemarrer un service
docker compose -f docker-compose.prod.yml restart frontend

# Arreter tous les services
docker compose -f docker-compose.prod.yml down

# Reconstruire apres modification
docker compose -f docker-compose.prod.yml up -d --build

# Acces shell au conteneur PHP
docker compose -f docker-compose.prod.yml exec php sh

# Executer une commande Symfony
docker compose -f docker-compose.prod.yml exec php php bin/console cache:clear
```

---

## Mise a jour du site

```bash
cd /var/www/labrulerie

# Recuperer les dernieres modifications
git pull origin main

# Reinstaller les dependances backend (si necessaire)
docker compose -f docker-compose.prod.yml exec php composer install --no-dev --optimize-autoloader

# Executer les nouvelles migrations (si necessaire)
docker compose -f docker-compose.prod.yml exec php php bin/console doctrine:migrations:migrate --no-interaction

# Reconstruire le frontend
docker compose -f docker-compose.prod.yml up -d --build frontend

# Vider le cache
docker compose -f docker-compose.prod.yml exec php php bin/console cache:clear --env=prod
```

---

## Sauvegarde de la base de donnees

```bash
# Creer une sauvegarde
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U $DB_USER $DB_NAME > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurer une sauvegarde
docker compose -f docker-compose.prod.yml exec -T postgres psql -U $DB_USER $DB_NAME < backup.sql
```

---

## Securite supplementaire (recommande)

```bash
# Configurer le firewall UFW
apt install ufw
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable

# Installer Fail2ban pour proteger SSH
apt install fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

---

## Troubleshooting

### Les certificats SSL ne se generent pas
- Verifiez que les DNS pointent bien vers votre VPS
- Verifiez que les ports 80 et 443 sont ouverts
- Consultez les logs Traefik: `docker compose -f docker-compose.prod.yml logs traefik`

### Erreur 502 Bad Gateway
- Le conteneur PHP n'est peut-etre pas pret
- Verifiez: `docker compose -f docker-compose.prod.yml ps`
- Consultez les logs: `docker compose -f docker-compose.prod.yml logs php`

### Le frontend ne charge pas
- Verifiez que le build s'est bien passe
- Consultez: `docker compose -f docker-compose.prod.yml logs frontend`
