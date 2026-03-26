# La Brûlerie - Documentation de Présentation

## Site E-commerce de Café et Thé Artisanal

---

## 1. Présentation Générale

**La Brûlerie** est une boutique en ligne moderne dédiée à la vente de cafés et thés d'exception. Le site offre une expérience utilisateur premium avec un design élégant baptisé "Espresso Moderne".

### Caractéristiques principales

- Catalogue produits avec filtres avancés
- Fiches produits détaillées (intensité, origine, notes aromatiques)
- Panier d'achat persistant
- Tunnel de commande complet
- Paiement sécurisé par carte bancaire (Stripe)
- Espace d'administration pour gérer les commandes

---

## 2. Accès au Site

### Site Public (Boutique)

| | |
|---|---|
| **URL** | http://localhost:3000 |
| **Pages principales** | Accueil, Catalogue, Fiche produit, Panier, Commande |

### Espace Administration (Backoffice)

| | |
|---|---|
| **URL** | http://localhost:3000/admin |
| **Email** | admin@labrulerie.fr |
| **Mot de passe** | admin123 |

---

## 3. Fonctionnalités Boutique

### 3.1 Page d'Accueil

- **Hero banner** avec image lifestyle café/thé
- **Sélection de produits** mis en avant
- **Sections thématiques** : Cafés, Thés
- Design responsive (mobile, tablette, desktop)

### 3.2 Catalogue Produits

- Affichage en grille des produits
- **Filtres disponibles** :
  - Par catégorie (Café, Thé)
  - Par type (Grain, Moulu, Capsules, Infusion...)
  - Par prix
- Tri par pertinence, prix, nouveautés
- Pagination

### 3.3 Fiche Produit

Chaque produit dispose d'une fiche détaillée avec :

| Information | Description |
|-------------|-------------|
| **Photos** | Image principale du produit |
| **Prix** | Prix de base et prix selon conditionnement |
| **Intensité** | Indicateur visuel avec grains de café (1-10) |
| **Caractéristiques** | Origine, notes aromatiques, process, variété |
| **Conditionnement** | Choix entre 250g, 500g, 1kg avec tarifs dégressifs |
| **Description** | Texte détaillé sur le produit |

### 3.4 Panier

- Ajout/suppression de produits
- Modification des quantités
- Calcul automatique du total
- Persistance (le panier est conservé même après fermeture du navigateur)
- Application de codes promo

### 3.5 Tunnel de Commande

**Étape 1 - Informations de livraison**
- Nom, prénom, email, téléphone
- Adresse de livraison complète

**Étape 2 - Mode de livraison**
- Livraison standard
- Livraison express
- Point relais

**Étape 3 - Paiement**
- Paiement sécurisé par carte bancaire (Visa, Mastercard, etc.)
- Traitement via Stripe (plateforme de paiement certifiée PCI-DSS)

**Étape 4 - Confirmation**
- Récapitulatif de commande
- Numéro de commande unique
- Email de confirmation

---

## 4. Espace Administration

### 4.1 Tableau de Bord

Vue d'ensemble avec indicateurs clés :

| Indicateur | Description |
|------------|-------------|
| **Total commandes** | Nombre total de commandes reçues |
| **Chiffre d'affaires** | Montant total des ventes |
| **Commandes en attente** | Commandes à traiter |
| **Clients** | Nombre de clients uniques |

### 4.2 Gestion des Commandes

**Liste des commandes** avec :
- Numéro de commande
- Informations client (nom, email)
- Date de commande
- Montant
- Statut actuel

**Filtres et recherche** :
- Recherche par numéro, email ou nom client
- Filtre par statut

**Statuts disponibles** :

| Statut | Description |
|--------|-------------|
| En attente | Commande reçue, paiement en cours |
| Payée | Paiement confirmé |
| En préparation | Commande en cours de préparation |
| Expédiée | Colis envoyé |
| Livrée | Colis reçu par le client |
| Annulée | Commande annulée |

**Détail d'une commande** :
- Informations complètes du client
- Liste des produits commandés
- Adresse de livraison
- Mode de livraison choisi
- Historique des changements de statut

### 4.3 Navigation Admin

Menu latéral avec accès à :
- Dashboard (tableau de bord)
- Commandes
- Produits (gestion catalogue)
- Clients
- Paramètres
- Retour au site public

---

## 5. Design "Espresso Moderne"

### Palette de Couleurs

| Couleur | Code | Usage |
|---------|------|-------|
| **Espresso** | #2D2926 | Textes principaux, éléments forts |
| **Caramel** | #C4A77D | Boutons, accents, prix |
| **Copper** | #B08D57 | Survol des boutons |
| **Crema** | #F5F1EB | Fonds de page |
| **Forest** | #4A5D4A | Éléments liés au thé |

### Typographie

- **Titres** : Police display élégante
- **Corps de texte** : Police lisible et moderne

### Éléments Visuels

- Coins arrondis (border-radius généreux)
- Ombres douces pour la profondeur
- Animations subtiles au survol
- Icônes FontAwesome cohérentes

---

## 6. Aspects Techniques

### Technologies Utilisées

| Composant | Technologie |
|-----------|-------------|
| **Frontend** | Next.js 14 (React) |
| **Langage** | TypeScript |
| **Styles** | Tailwind CSS |
| **État** | Zustand |
| **Paiement** | Stripe |

### Compatibilité Navigateurs

- Google Chrome (recommandé)
- Mozilla Firefox
- Safari
- Microsoft Edge

### Responsive Design

Le site s'adapte automatiquement à tous les écrans :
- Desktop (1200px+)
- Tablette (768px - 1199px)
- Mobile (< 768px)

---

## 7. Sécurité

| Aspect | Mesure |
|--------|--------|
| **Paiements** | Traités par Stripe (certifié PCI-DSS Level 1) |
| **Données bancaires** | Jamais stockées sur le site |
| **Authentification** | Sessions sécurisées |
| **HTTPS** | Recommandé pour la production |

---

## 8. Démarrage du Site

### Prérequis

- Node.js version 18 ou supérieure
- npm (gestionnaire de paquets)

### Commandes

```bash
# Se placer dans le dossier frontend
cd frontend

# Installer les dépendances (première fois uniquement)
npm install

# Démarrer le serveur de développement
npm run dev
```

Le site sera accessible sur **http://localhost:3000**

### Pour la Production

```bash
# Construire le site optimisé
npm run build

# Démarrer en mode production
npm start
```

---

## 9. Configuration Stripe (Paiement)

Pour activer les paiements réels, configurer les clés Stripe dans le fichier `.env.local` :

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_votre_cle_publique
STRIPE_SECRET_KEY=sk_live_votre_cle_secrete
```

> **Note** : En mode test, utiliser les clés commençant par `pk_test_` et `sk_test_`

---

## 10. Support et Évolutions Futures

### Fonctionnalités Prévues

- [ ] Gestion complète du catalogue produits via l'admin
- [ ] Système de comptes clients
- [ ] Historique des commandes pour les clients
- [ ] Newsletter et promotions
- [ ] Avis clients sur les produits
- [ ] Programme de fidélité

### Contact Support Technique

Pour toute question technique ou demande d'évolution, contactez votre développeur.

---

## 11. Annexes

### A. Structure des URLs

| Page | URL |
|------|-----|
| Accueil | / |
| Catalogue | /products |
| Fiche produit | /product/[id] |
| Panier | /cart |
| Commande | /checkout |
| Confirmation | /checkout/success |
| Connexion | /login |
| Admin - Dashboard | /admin |
| Admin - Commandes | /admin/orders |
| Admin - Détail commande | /admin/orders/[id] |
| Admin - Produits | /admin/products |
| Admin - Clients | /admin/customers |

### B. Tarification Conditionnement

| Poids | Multiplicateur | Exemple (base 10€) |
|-------|----------------|-------------------|
| 250g | x1.0 | 10,00€ |
| 500g | x1.9 | 19,00€ |
| 1kg | x3.6 | 36,00€ |

---

*Document généré le 27 novembre 2025*
*Version 1.0*
