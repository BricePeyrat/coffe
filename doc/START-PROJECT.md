# 🚀 TeaBrewCommerce - Instructions de Démarrage

## Prompt à utiliser avec Claude Code

Copie ce texte complet dans Claude Code pour initialiser le projet :

---

# Initialisation du Projet TeaBrewCommerce

Je veux créer TeaBrewCommerce, une plateforme e-commerce spécialisée dans la vente de café et thé haut de gamme.

## Stack Technique
- **Backend**: Symfony 7 + API Platform 3, PostgreSQL, Redis, Meilisearch
- **Frontend**: Next.js 14 (App Router), TypeScript, TanStack Query, Zustand, Tailwind CSS
- **Paiements**: Stripe + Paynovate (3D Secure)
- **Infrastructure**: Docker, MinIO, Mailpit

## Agents Disponibles
J'ai créé 5 agents spécialisés dans `/Users/bricepeyrat/Project/claude-coffee/doc` :
- `agent-main.md` : Orchestrateur principal du projet
- `agent-backend.md` : Expert Symfony/API Platform
- `agent-frontend.md` : Expert Next.js/React
- `agent-database.md` : Expert PostgreSQL/Data
- `agent-payment.md` : Expert Intégrations Paiements

## Actions à Réaliser

1. **Lis d'abord l'agent principal** (`agent-main.md`) pour comprendre l'architecture globale

2. **Initialise la structure du projet** :
   ```
   teabrew-commerce/
   ├── backend/      # API Symfony
   ├── frontend/     # App Next.js
   ├── docker/       # Configuration Docker
   └── docs/         # Documentation
   ```

3. **Configure l'environnement de développement** :
   - Docker Compose avec tous les services
   - Variables d'environnement
   - Git avec .gitignore appropriés

4. **Crée les entités principales** :
   - Product (avec variants café/thé)
   - Category (hiérarchique)
   - User (avec préférences)
   - Order & OrderItem
   - Subscription
   - Review

5. **Implémente les fonctionnalités core** :
   - API REST avec API Platform
   - Authentification JWT
   - Catalogue produits avec filtres
   - Panier et checkout
   - Intégration Stripe

## Commandes Rapides

### Initialisation Backend
```bash
composer create-project symfony/skeleton:"7.1.*" backend
cd backend
composer require api
composer require symfony/orm-pack
composer require lexik/jwt-authentication-bundle
composer require stripe/stripe-php
```

### Initialisation Frontend
```bash
npx create-next-app@14 frontend --typescript --tailwind --app
cd frontend
npm install @tanstack/react-query zustand @stripe/stripe-js
npx shadcn@latest init
```

### Docker
```bash
docker-compose up -d
docker-compose exec php bin/console doctrine:migrations:migrate
docker-compose exec php bin/console app:index-products
```

## Fonctionnalités Prioritaires

### Phase 1 - MVP (Semaine 1-2)
- [ ] Structure et configuration
- [ ] Modèles de données
- [ ] API CRUD produits
- [ ] Listing produits frontend
- [ ] Panier basique
- [ ] Checkout avec Stripe

### Phase 2 - Features (Semaine 3-4)
- [ ] Système de filtres avancés
- [ ] Recherche Meilisearch
- [ ] Comptes utilisateurs
- [ ] Historique commandes
- [ ] Reviews et ratings
- [ ] Intégration Paynovate

### Phase 3 - Croissance (Semaine 5-6)
- [ ] Programme fidélité
- [ ] Abonnements récurrents
- [ ] Recommandations IA
- [ ] Multi-devises
- [ ] Blog SEO
- [ ] Analytics dashboard

## Notes Importantes

- **Utilise les agents spécialisés** pour chaque domaine
- **Respecte les conventions** définies dans agent-main.md
- **Tests unitaires** dès le début (TDD recommandé)
- **Documentation API** avec OpenAPI/Swagger
- **Commits atomiques** avec messages clairs
- **Code reviews** via les agents avant de finaliser

## Support et Aide

Si tu as besoin d'aide sur un aspect spécifique :
- **Backend/API** → Consulte `agent-backend.md`
- **Frontend/UI** → Consulte `agent-frontend.md`
- **Base de données** → Consulte `agent-database.md`
- **Paiements** → Consulte `agent-payment.md`
- **Architecture** → Consulte `agent-main.md`

---

Commence par me confirmer que tu as bien accès aux agents, puis on initialise le projet étape par étape.
