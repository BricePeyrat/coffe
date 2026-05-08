#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# La Brulerie - Script de deploiement
# ============================================================
# Usage:
#   ./deploy.sh              # Deploiement production complet
#   ./deploy.sh --dev        # Deploiement local (dev)
#   ./deploy.sh --check      # Verification pre-deploiement uniquement
#   ./deploy.sh --rollback   # Rollback au tag git precedent
# ============================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# --- Couleurs ---
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# --- Fonctions utilitaires ---
log()   { echo -e "${BLUE}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }
fail()  { error "$1"; exit 1; }

SEPARATOR="============================================================"

# --- Arguments ---
MODE="prod"
CHECK_ONLY=false
ROLLBACK=false

for arg in "$@"; do
  case $arg in
    --dev)       MODE="dev" ;;
    --check)     CHECK_ONLY=true ;;
    --rollback)  ROLLBACK=true ;;
    --help|-h)
      echo "Usage: ./deploy.sh [--dev|--check|--rollback|--help]"
      exit 0
      ;;
    *) warn "Argument inconnu: $arg" ;;
  esac
done

# ============================================================
# ROLLBACK
# ============================================================
if [ "$ROLLBACK" = true ]; then
  echo -e "\n${SEPARATOR}"
  log "ROLLBACK vers le deploiement precedent"
  echo -e "${SEPARATOR}\n"

  PREVIOUS_TAG=$(git tag --sort=-creatordate | grep '^deploy-' | head -2 | tail -1)
  if [ -z "$PREVIOUS_TAG" ]; then
    fail "Aucun tag de deploiement precedent trouve"
  fi

  warn "Rollback vers: $PREVIOUS_TAG"
  read -p "Confirmer le rollback ? (y/N) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    log "Rollback annule"
    exit 0
  fi

  git checkout "$PREVIOUS_TAG"

  if [ "$MODE" = "prod" ]; then
    docker compose -f docker-compose.prod.yml up -d --build
  else
    docker compose up -d --build
  fi

  ok "Rollback effectue vers $PREVIOUS_TAG"
  exit 0
fi

# ============================================================
# PHASE 1 : Verifications pre-deploiement
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 1 : Verifications pre-deploiement"
echo -e "${SEPARATOR}\n"

ERRORS=0

# 1.1 Outils requis
log "Verification des outils..."
for cmd in docker git node npm php composer; do
  if command -v "$cmd" &> /dev/null; then
    ok "$cmd : $(command -v "$cmd")"
  else
    if [ "$cmd" = "php" ] || [ "$cmd" = "composer" ]; then
      warn "$cmd non trouve localement (OK si Docker gere le build)"
    else
      error "$cmd n'est pas installe"
      ERRORS=$((ERRORS + 1))
    fi
  fi
done

# Docker Compose
if docker compose version &> /dev/null; then
  ok "docker compose : disponible"
else
  error "docker compose n'est pas disponible"
  ERRORS=$((ERRORS + 1))
fi

# 1.2 Fichiers requis
log "Verification des fichiers de configuration..."

REQUIRED_FILES=(
  "docker-compose.yml"
  "docker/php/Dockerfile"
  "docker/php/Dockerfile.prod"
  "docker/nginx/default.conf"
  "docker/nginx/prod.conf"
  "frontend/Dockerfile"
  "frontend/package.json"
  "backend/composer.json"
)

if [ "$MODE" = "prod" ]; then
  REQUIRED_FILES+=("docker-compose.prod.yml")
fi

for file in "${REQUIRED_FILES[@]}"; do
  if [ -f "$file" ]; then
    ok "$file"
  else
    error "Fichier manquant : $file"
    ERRORS=$((ERRORS + 1))
  fi
done

# 1.3 Variables d'environnement (production)
if [ "$MODE" = "prod" ]; then
  log "Verification des variables d'environnement production..."

  # Verifier .env.prod ou .env a la racine
  ENV_FILE=""
  if [ -f ".env.prod" ]; then
    ENV_FILE=".env.prod"
  elif [ -f ".env" ]; then
    ENV_FILE=".env"
  fi

  REQUIRED_PROD_VARS=(
    "DOMAIN"
    "ACME_EMAIL"
    "DB_NAME"
    "DB_USER"
    "DB_PASSWORD"
    "REDIS_PASSWORD"
    "APP_SECRET"
    "STRIPE_SECRET_KEY"
    "STRIPE_PUBLIC_KEY"
    "STRIPE_WEBHOOK_SECRET"
  )

  if [ -n "$ENV_FILE" ]; then
    ok "Fichier env : $ENV_FILE"
    for var in "${REQUIRED_PROD_VARS[@]}"; do
      if grep -q "^${var}=" "$ENV_FILE" 2>/dev/null; then
        VALUE=$(grep "^${var}=" "$ENV_FILE" | cut -d'=' -f2- | sed 's/^["'\'']//; s/["'\'']$//')
        # Verifier que ce n'est pas un placeholder
        if [[ "$VALUE" == *"your_"* ]] || [[ "$VALUE" == *"change_"* ]] || [[ "$VALUE" == *"ChangeMe"* ]] || [ -z "$VALUE" ]; then
          warn "$var : valeur placeholder detectee, a remplacer"
        else
          # Format checks for selected vars
          case "$var" in
            DOMAIN)
              if ! [[ "$VALUE" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]]; then
                error "$var : format invalide ($VALUE)"
                ERRORS=$((ERRORS + 1))
              else
                ok "$var : defini ($VALUE)"
              fi
              ;;
            ACME_EMAIL)
              if ! [[ "$VALUE" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]]; then
                error "$var : email invalide ($VALUE)"
                ERRORS=$((ERRORS + 1))
              else
                ok "$var : defini"
              fi
              ;;
            STRIPE_WEBHOOK_SECRET)
              if ! [[ "$VALUE" =~ ^whsec_ ]]; then
                error "$var : doit commencer par 'whsec_' (cf. Stripe Dashboard)"
                ERRORS=$((ERRORS + 1))
              else
                ok "$var : defini"
              fi
              ;;
            STRIPE_SECRET_KEY)
              if ! [[ "$VALUE" =~ ^sk_(test|live)_ ]]; then
                error "$var : doit commencer par 'sk_test_' ou 'sk_live_'"
                ERRORS=$((ERRORS + 1))
              else
                ok "$var : defini"
              fi
              ;;
            *)
              ok "$var : defini"
              ;;
          esac
        fi
      else
        error "$var : manquant dans $ENV_FILE"
        ERRORS=$((ERRORS + 1))
      fi
    done
  else
    warn "Aucun fichier .env.prod trouve - creez-le avant le deploiement prod"
    warn "Template : cp .env.prod.example .env.prod && nano .env.prod"
    ERRORS=$((ERRORS + 1))
  fi
fi

# 1.4 JWT Keys
log "Verification des cles JWT..."
if [ -f "backend/config/jwt/private.pem" ] && [ -f "backend/config/jwt/public.pem" ]; then
  ok "Cles JWT presentes"
  # Verifier les permissions
  PERMS=$(stat -f "%Lp" "backend/config/jwt/private.pem" 2>/dev/null || stat -c "%a" "backend/config/jwt/private.pem" 2>/dev/null)
  if [ "$PERMS" != "600" ] && [ "$PERMS" != "400" ]; then
    warn "private.pem a des permissions $PERMS (devrait etre 600)"
    if [ "$MODE" = "prod" ]; then
      log "Correction des permissions..."
      chmod 600 backend/config/jwt/private.pem
      ok "Permissions corrigees"
    fi
  else
    ok "Permissions private.pem : $PERMS"
  fi
else
  warn "Cles JWT manquantes - elles seront generees lors du deploiement"
fi

# 1.5 Verification des dependances backend
log "Verification des dependances backend critiques..."
if [ -f "backend/composer.json" ]; then
  MISSING_DEPS=()
  for dep in "stripe/stripe-php" "symfony/mailer"; do
    if grep -q "\"$dep\"" backend/composer.json; then
      ok "composer: $dep"
    else
      error "composer: $dep manquant dans composer.json"
      MISSING_DEPS+=("$dep")
      ERRORS=$((ERRORS + 1))
    fi
  done
  if [ ${#MISSING_DEPS[@]} -gt 0 ]; then
    warn "Lancez: cd backend && composer require ${MISSING_DEPS[*]}"
  fi
fi

# 1.6 Git status
log "Verification de l'etat Git..."
if [ -d ".git" ]; then
  UNCOMMITTED=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  if [ "$UNCOMMITTED" -gt 0 ]; then
    warn "$UNCOMMITTED fichier(s) non commite(s)"
    if [ "$MODE" = "prod" ]; then
      warn "Il est recommande de commiter avant un deploiement production"
    fi
  else
    ok "Working directory propre"
  fi
  BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  ok "Branche : $BRANCH"
  COMMIT=$(git rev-parse --short HEAD 2>/dev/null)
  ok "Commit : $COMMIT"
fi

# Resultat des verifications
echo ""
if [ $ERRORS -gt 0 ]; then
  error "$ERRORS erreur(s) detectee(s)"
  if [ "$CHECK_ONLY" = true ] || [ "$MODE" = "prod" ]; then
    fail "Corrigez les erreurs avant de deployer"
  else
    warn "Mode dev : on continue malgre les erreurs"
  fi
else
  ok "Toutes les verifications sont passees"
fi

if [ "$CHECK_ONLY" = true ]; then
  log "Mode verification uniquement, arret ici."
  exit 0
fi

# ============================================================
# PHASE 2 : Preparation du backend
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 2 : Preparation du backend"
echo -e "${SEPARATOR}\n"

# 2.1 Installation des dependances (si PHP local disponible)
if command -v composer &> /dev/null && [ "$MODE" = "dev" ]; then
  log "Installation des dependances Composer..."
  (cd backend && composer install --no-interaction --optimize-autoloader)
  ok "Dependances installees"
elif [ "$MODE" = "prod" ]; then
  log "Les dependances seront installees dans le conteneur Docker"
fi

# 2.2 Generation des cles JWT si absentes
if [ ! -f "backend/config/jwt/private.pem" ]; then
  log "Generation des cles JWT..."
  mkdir -p backend/config/jwt
  if command -v openssl &> /dev/null; then
    JWT_PASSPHRASE=${JWT_PASSPHRASE:-$(openssl rand -hex 32)}
    openssl genpkey -out backend/config/jwt/private.pem -aes256 -algorithm rsa -pkeyopt rsa_keygen_bits:4096 -pass "pass:$JWT_PASSPHRASE"
    openssl pkey -in backend/config/jwt/private.pem -out backend/config/jwt/public.pem -pubout -passin "pass:$JWT_PASSPHRASE"
    chmod 600 backend/config/jwt/private.pem
    ok "Cles JWT generees (passphrase: voir variable JWT_PASSPHRASE)"
  else
    warn "openssl non disponible - generez les cles manuellement"
  fi
fi

# ============================================================
# PHASE 3 : Preparation du frontend
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 3 : Preparation du frontend"
echo -e "${SEPARATOR}\n"

if [ "$MODE" = "dev" ]; then
  log "Installation des dependances npm..."
  (cd frontend && npm ci)
  ok "Dependances frontend installees"

  log "Verification du build TypeScript..."
  if (cd frontend && npx tsc --noEmit 2>/dev/null); then
    ok "TypeScript : pas d'erreurs"
  else
    warn "TypeScript : des erreurs ont ete detectees (non bloquant en dev)"
  fi
else
  log "Le frontend sera build dans le conteneur Docker"
fi

# ============================================================
# PHASE 4 : Docker Build & Deploy
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 4 : Docker Build & Deploy"
echo -e "${SEPARATOR}\n"

if [ "$MODE" = "prod" ]; then
  COMPOSE_FILE="docker-compose.prod.yml"
  log "Mode PRODUCTION avec $COMPOSE_FILE"

  # Charger les variables d'env
  if [ -f ".env.prod" ]; then
    set -a
    source .env.prod
    set +a
    ok "Variables d'environnement chargees depuis .env.prod"
  fi
else
  COMPOSE_FILE="docker-compose.yml"
  log "Mode DEVELOPPEMENT avec $COMPOSE_FILE"
fi

# 4.1 Pull des images de base
log "Pull des images Docker..."
docker compose -f "$COMPOSE_FILE" pull --ignore-pull-failures 2>/dev/null || true
ok "Images a jour"

# 4.2 Build
log "Build des conteneurs..."
docker compose -f "$COMPOSE_FILE" build --no-cache
ok "Build termine"

# 4.3 Demarrage
log "Demarrage des services..."
docker compose -f "$COMPOSE_FILE" up -d
ok "Services demarres"

# 4.4 Attente des healthchecks
log "Attente de la base de donnees..."
RETRIES=30
while [ $RETRIES -gt 0 ]; do
  if docker compose -f "$COMPOSE_FILE" exec -T postgres pg_isready -U "${DB_USER:-teabrew}" &>/dev/null; then
    ok "PostgreSQL pret"
    break
  fi
  RETRIES=$((RETRIES - 1))
  sleep 2
done
if [ $RETRIES -eq 0 ]; then
  warn "PostgreSQL n'a pas repondu dans les temps"
fi

# ============================================================
# PHASE 5 : Post-deploiement backend
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 5 : Post-deploiement backend"
echo -e "${SEPARATOR}\n"

PHP_CONTAINER="teabrew_php"
if [ "$MODE" = "prod" ]; then
  PHP_CONTAINER="labrulerie_php"
fi

# 5.1 Composer install dans le conteneur (prod)
if [ "$MODE" = "prod" ]; then
  log "Installation des dependances Composer (production)..."
  docker exec "$PHP_CONTAINER" composer install --no-dev --optimize-autoloader --no-interaction
  ok "Dependances installees (prod)"
fi

# 5.2 Migrations
log "Execution des migrations..."
docker exec "$PHP_CONTAINER" php bin/console doctrine:migrations:migrate --no-interaction
ok "Migrations executees"

# 5.3 Cache
log "Nettoyage du cache Symfony..."
docker exec "$PHP_CONTAINER" php bin/console cache:clear --env="${APP_ENV:-prod}"
docker exec "$PHP_CONTAINER" php bin/console cache:warmup --env="${APP_ENV:-prod}"
ok "Cache regenere"

# 5.4 Verification Doctrine
log "Verification du schema Doctrine..."
SCHEMA_STATUS=$(docker exec "$PHP_CONTAINER" php bin/console doctrine:schema:validate --no-interaction 2>&1 || true)
if echo "$SCHEMA_STATUS" | grep -q "is in sync"; then
  ok "Schema en sync avec les entites"
else
  warn "Schema potentiellement desynchronise - verifiez les migrations"
fi

# ============================================================
# PHASE 6 : Verification post-deploiement
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 6 : Verification post-deploiement"
echo -e "${SEPARATOR}\n"

HEALTH_ERRORS=0

# 6.1 Status des conteneurs
log "Status des conteneurs..."
RUNNING=$(docker compose -f "$COMPOSE_FILE" ps --format "table {{.Name}}\t{{.Status}}" 2>/dev/null)
echo "$RUNNING"
echo ""

# 6.2 Health checks
if [ "$MODE" = "prod" ]; then
  API_URL="https://api.${DOMAIN:-localhost}"
  FRONTEND_URL="https://${DOMAIN:-localhost}"
else
  API_URL="http://localhost:3112"
  FRONTEND_URL="http://localhost:3111"
fi

# Test API backend
log "Test API backend ($API_URL)..."
sleep 3
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/api/products" --max-time 10 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  ok "API /api/products : HTTP $HTTP_CODE"
else
  warn "API /api/products : HTTP $HTTP_CODE"
  HEALTH_ERRORS=$((HEALTH_ERRORS + 1))
fi

# Test Nginx health
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health" --max-time 5 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  ok "Nginx /health : HTTP $HTTP_CODE"
else
  warn "Nginx /health : HTTP $HTTP_CODE"
fi

# Test Frontend
log "Test frontend ($FRONTEND_URL)..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" --max-time 10 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  ok "Frontend : HTTP $HTTP_CODE"
else
  warn "Frontend : HTTP $HTTP_CODE (peut prendre quelques secondes au demarrage)"
  HEALTH_ERRORS=$((HEALTH_ERRORS + 1))
fi

# Test pages legales
for page in cgv confidentialite retours; do
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL/$page" --max-time 5 2>/dev/null || echo "000")
  if [ "$HTTP_CODE" = "200" ]; then
    ok "/$page : HTTP $HTTP_CODE"
  else
    warn "/$page : HTTP $HTTP_CODE"
  fi
done

# 6.3 Mailpit (dev only)
if [ "$MODE" = "dev" ]; then
  log "Test Mailpit..."
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:8028" --max-time 5 2>/dev/null || echo "000")
  if [ "$HTTP_CODE" = "200" ]; then
    ok "Mailpit UI : http://localhost:8028"
  else
    warn "Mailpit non accessible"
  fi
fi

# ============================================================
# PHASE 7 : Tag de deploiement
# ============================================================
echo -e "\n${SEPARATOR}"
log "PHASE 7 : Tag de deploiement"
echo -e "${SEPARATOR}\n"

DEPLOY_TAG="deploy-$(date +%Y%m%d-%H%M%S)"
if [ -d ".git" ]; then
  git tag "$DEPLOY_TAG" 2>/dev/null || true
  ok "Tag cree : $DEPLOY_TAG (utilisable pour rollback)"
fi

# ============================================================
# RESUME
# ============================================================
echo -e "\n${SEPARATOR}"
echo -e "${GREEN}  DEPLOIEMENT TERMINE${NC}"
echo -e "${SEPARATOR}\n"

echo -e "  Mode      : ${BLUE}${MODE}${NC}"
echo -e "  Branche   : ${BLUE}${BRANCH:-n/a}${NC}"
echo -e "  Commit    : ${BLUE}${COMMIT:-n/a}${NC}"
echo -e "  Tag       : ${BLUE}${DEPLOY_TAG}${NC}"
echo ""

if [ "$MODE" = "dev" ]; then
  echo -e "  ${GREEN}Frontend${NC}  : http://localhost:3111"
  echo -e "  ${GREEN}API${NC}       : http://localhost:3112/api"
  echo -e "  ${GREEN}Mailpit${NC}   : http://localhost:8028"
  echo -e "  ${GREEN}MinIO${NC}     : http://localhost:9011"
else
  echo -e "  ${GREEN}Frontend${NC}  : https://${DOMAIN:-labrulerie.fr}"
  echo -e "  ${GREEN}API${NC}       : https://api.${DOMAIN:-labrulerie.fr}/api"
  echo -e "  ${GREEN}Traefik${NC}   : https://traefik.${DOMAIN:-labrulerie.fr}"
fi

echo ""

if [ $HEALTH_ERRORS -gt 0 ]; then
  warn "$HEALTH_ERRORS service(s) ne repondent pas encore"
  warn "Attendez quelques secondes et verifiez avec: docker compose -f $COMPOSE_FILE logs -f"
else
  ok "Tous les services repondent correctement"
fi

echo ""
log "Commandes utiles :"
echo "  Logs temps reel : docker compose -f $COMPOSE_FILE logs -f"
echo "  Status          : docker compose -f $COMPOSE_FILE ps"
echo "  Arreter         : docker compose -f $COMPOSE_FILE down"
echo "  Rollback        : ./deploy.sh --rollback"
echo ""
