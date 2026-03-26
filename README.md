# TeaBrewCommerce

Une plateforme e-commerce spécialisée dans la vente de café et thé haut de gamme.

## Stack Technique

### Backend
- **Framework**: Symfony 7.1
- **API**: API Platform 3.4
- **Base de données**: PostgreSQL 16
- **Cache**: Redis 7.2
- **Recherche**: Meilisearch 1.9
- **Authentification**: JWT (Lexik)
- **Paiements**: Stripe

### Frontend
- **Framework**: Next.js 14.2 (App Router)
- **Language**: TypeScript 5.5
- **Styling**: Tailwind CSS 3.4
- **State Management**: Zustand 4.5
- **Data Fetching**: TanStack Query v5
- **Paiements**: Stripe.js

### Infrastructure
- **Containerisation**: Docker & Docker Compose
- **Stockage d'objets**: MinIO (S3-compatible)
- **Email (dev)**: Mailpit

## Démarrage Rapide

### Prérequis
- Docker & Docker Compose
- Node.js 20+
- Composer 2+

### Installation

1. Cloner le repository
```bash
git clone <repository-url>
cd teabrew-commerce
```

2. Démarrer les services Docker
```bash
docker-compose up -d
```

3. Installer les dépendances backend
```bash
cd backend
composer install
```

4. Générer les clés JWT
```bash
php bin/console lexik:jwt:generate-keypair
```

5. Créer la base de données
```bash
docker-compose exec php bin/console doctrine:database:create
docker-compose exec php bin/console doctrine:migrations:migrate
```

6. Installer les dépendances frontend
```bash
cd ../frontend
npm install
```

7. Démarrer le serveur de développement frontend
```bash
npm run dev
```

### Accès aux services

- **Frontend**: http://localhost:3005
- **Backend API**: http://localhost:8080/api
- **API Documentation**: http://localhost:8080/api/docs
- **Mailpit UI**: http://localhost:8025
- **MinIO Console**: http://localhost:9011
- **Meilisearch**: http://localhost:7700

## Structure du Projet

```
teabrew-commerce/
├── backend/          # API Symfony + API Platform
│   ├── src/
│   │   ├── Entity/          # 11 entités
│   │   │   ├── Product.php          # Produits (café/thé)
│   │   │   ├── ProductImage.php     # Images multiples
│   │   │   ├── Category.php         # Catégories hiérarchiques
│   │   │   ├── Cart.php             # Panier
│   │   │   ├── CartItem.php         # Articles du panier
│   │   │   ├── User.php             # Utilisateurs
│   │   │   ├── Order.php            # Commandes
│   │   │   ├── OrderItem.php        # Articles de commande
│   │   │   ├── Review.php           # Avis clients
│   │   │   └── Address.php          # Adresses
│   │   └── Repository/      # Repositories avec méthodes custom
│   └── migrations/          # Migrations de base de données
├── frontend/         # Application Next.js
├── docker/           # Configuration Docker
│   ├── nginx/       # Configuration Nginx
│   └── php/         # Configuration PHP-FPM
├── docs/            # Documentation du projet
└── doc/             # Agents de développement
```

## Entités et Fonctionnalités

### Catalogue Produits
- **Product** : Gestion complète des produits café/thé
  - Informations de base (nom, SKU, slug, type)
  - Descriptions courtes et longues
  - Prix avec support des réductions (discount)
  - Stock et disponibilité
  - Notes aromatiques et intensité
  - Origine et méthode de traitement
  - Badges et marqueurs (Featured, Bestseller)
  - Livraison gratuite optionnelle
  - Support multi-images via ProductImage
  - Calcul automatique du prix final après réduction

### Gestion Panier
- **Cart** : Panier persistant
  - Support utilisateurs authentifiés ET anonymes (via session)
  - Calcul automatique des totaux
  - Comptage des articles
  - Méthodes de recherche et gestion des items

- **CartItem** : Articles du panier
  - Quantités et prix
  - Calcul automatique des sous-totaux

### Système de Commandes
- **Order** : Gestion des commandes
  - Numéro de commande unique
  - Statuts de commande
  - Calculs de prix (subtotal, taxes, frais de port, réductions)
  - Adresses de livraison/facturation
  - Intégration Stripe (payment intent)
  - Suivi des dates (paiement, expédition, livraison)

### Utilisateurs et Authentification
- **User** : Comptes utilisateurs
  - Authentification JWT
  - Profils avec préférences gustatives
  - Points de fidélité
  - Gestion des adresses multiples
  - Historique de commandes

### Système d'Avis
- **Review** : Avis et notes clients
  - Notation 1-5 étoiles
  - Commentaires
  - Validation des achats vérifiés
  - Système de modération

## Documentation

Pour plus d'informations sur l'architecture et les conventions de développement, consultez les agents spécialisés dans le dossier `/doc` :

- `agent-main.md` - Architecture globale
- `agent-backend.md` - Backend Symfony/API Platform
- `agent-frontend.md` - Frontend Next.js/React
- `agent-database.md` - Base de données PostgreSQL
- `agent-payment.md` - Intégrations paiements

## Fonctionnalités

### Phase 1 - MVP
- [ ] Catalogue produits (café et thé)
- [ ] Recherche et filtres
- [ ] Panier d'achat
- [ ] Checkout avec Stripe
- [ ] Authentification utilisateur

### Phase 2 - Features
- [ ] Système de reviews
- [ ] Comptes utilisateurs
- [ ] Historique de commandes
- [ ] Recherche avancée (Meilisearch)
- [ ] Multi-devises

### Phase 3 - Croissance
- [ ] Programme de fidélité
- [ ] Abonnements récurrents
- [ ] Recommandations personnalisées
- [ ] Dashboard analytics

## Contribution

Les contributions sont les bienvenues ! Veuillez consulter les conventions de code dans `doc/agent-main.md`.

## Licence

Propriétaire - Tous droits réservés
