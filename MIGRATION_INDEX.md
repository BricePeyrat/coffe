# 📚 Index de Migration - CaféNoël Frontend

Guide de navigation dans la documentation de migration Symfony/Twig → Next.js 14.

---

## 📄 Documents disponibles

### 1. **MIGRATION_PLAN.json** (35 KB)
**Format:** JSON structuré
**Contenu:** Plan complet de migration au format JSON avec toutes les données structurées
**Utilisation:** Pour parsing automatique, scripts, ou import dans des outils

**Sections principales:**
- Inventaire complet (pages, composants, tabs)
- Thème Tailwind (couleurs, fonts, animations)
- Conversions Alpine.js → React
- Structure Next.js proposée
- Dépendances NPM
- Intégration API
- Interfaces TypeScript
- Hooks personnalisés
- Plan par phases
- Challenges & Solutions

---

### 2. **MIGRATION_ANALYSIS.md** (17 KB)
**Format:** Markdown lisible
**Contenu:** Analyse détaillée et plan de migration en français
**Utilisation:** Document principal de référence pour l'équipe

**Sections principales:**
- 📊 Inventaire du projet (10 pages, 20+ composants)
- 🎨 Design System (couleurs, typographie, animations)
- 🔄 Conversions Alpine.js → React
- 🏗️ Structure Next.js proposée (arborescence complète)
- 📦 Dépendances NPM à ajouter
- 🔌 API Platform endpoints requis
- 📐 Interfaces TypeScript principales
- 🪝 Custom Hooks à créer
- 🗓️ Plan de migration par phases (8 phases, 15-20 jours)
- ⚠️ Challenges & Solutions (10 points identifiés)
- 📝 Notes importantes
- ✅ Checklist d'exécution

**Phases de migration:**
1. Foundation & Layout (2-3j) - HIGH
2. Homepage (2-3j) - HIGH
3. Product Pages (3-4j) - HIGH
4. Cart & Wishlist (2-3j) - HIGH
5. Authentication (2-3j) - MEDIUM
6. User Pages (1-2j) - MEDIUM
7. Shared Components (1-2j) - LOW
8. Optimization & Polish (2-3j) - LOW

---

### 3. **COMPONENTS_MAPPING.md** (28 KB)
**Format:** Markdown avec exemples de code
**Contenu:** Mapping détaillé de chaque composant Twig vers React/TypeScript
**Utilisation:** Guide de référence pour conversion de composants

**Composants documentés:**

#### Layout Components
- ✅ Header (navigation, cart badge, user dropdown)
- ✅ Footer (3 colonnes, newsletter)
- ✅ UserDropdown (Alpine.js → React hooks)
- ✅ Breadcrumb

#### Home Components
- ✅ Hero (avec animation snowflakes)
- ✅ PromoBanner (livraison/cadeau)

#### Product Components
- ✅ ProductCardLarge (featured collections)
- ✅ ProductCardCompact (carousel bestsellers)
- ✅ ProductGallery (images + thumbnails)
- ✅ Tabs System (Stimulus → React state)

#### Cart Components
- ✅ CartItem (avec quantité)
- ✅ QuantitySelector (increment/decrement)

#### Shared Components
- ✅ RatingStars (5 étoiles notation)
- ✅ FlashMessage / Toast (react-hot-toast)

**Chaque composant inclut:**
- Props Twig originaux
- Interface TypeScript React
- Notes de conversion
- Code React complet
- Exemples d'utilisation

---

### 4. **QUICK_START.md** (15 KB)
**Format:** Markdown pratique
**Contenu:** Guide de démarrage rapide avec commandes et snippets
**Utilisation:** Setup initial et référence quotidienne

**Sections:**
- 🚀 Installation initiale (commandes NPM)
- 📁 Structure de dossiers à créer
- ⚙️ Configuration Tailwind personnalisée
- 🎨 Styles globaux (globals.css)
- 🔧 TypeScript Interfaces complètes
- 🌐 Configuration API Client (axios + interceptors)
- 🎣 React Query Setup
- 🪝 Hooks d'exemple (useCart)
- 🔐 Variables d'environnement
- 📝 Snippets VS Code
- 🚦 Commandes de développement
- 🧪 Tests rapides
- 🎯 Checklist premier démarrage

**Commandes utiles:**
```bash
npm install @tanstack/react-query axios react-hook-form zod
npm run dev
npm run build
```

---

### 5. **README.md** (5.6 KB)
**Format:** Markdown
**Contenu:** README du projet (déjà existant)
**Utilisation:** Introduction générale au projet

---

## 🎯 Navigation rapide par besoin

### Je veux...

#### Comprendre le scope global de la migration
→ **MIGRATION_ANALYSIS.md** (Section "Inventaire" + "Plan par phases")

#### Voir toutes les données en JSON
→ **MIGRATION_PLAN.json**

#### Convertir un composant Twig spécifique
→ **COMPONENTS_MAPPING.md** (Chercher le nom du composant)

#### Commencer la migration maintenant
→ **QUICK_START.md** (Section "Installation initiale" + "Checklist")

#### Configurer Tailwind avec les couleurs custom
→ **QUICK_START.md** (Section "Configuration Tailwind")

#### Voir les interfaces TypeScript
→ **QUICK_START.md** (Section "TypeScript Interfaces")
→ **MIGRATION_PLAN.json** (Section "typescript_interfaces")

#### Comprendre les conversions Alpine.js → React
→ **MIGRATION_ANALYSIS.md** (Section "Conversions Alpine.js → React")
→ **COMPONENTS_MAPPING.md** (Composant "UserDropdown")

#### Voir la structure Next.js complète
→ **MIGRATION_ANALYSIS.md** (Section "Structure Next.js")
→ **MIGRATION_PLAN.json** (Section "nextjs_structure")

#### Installer les dépendances
→ **QUICK_START.md** (Section "Installation initiale")
→ **MIGRATION_ANALYSIS.md** (Section "Dépendances NPM")

#### Configurer l'API client
→ **QUICK_START.md** (Section "Configuration API Client")
→ **MIGRATION_ANALYSIS.md** (Section "API Platform - Endpoints")

#### Créer un hook personnalisé
→ **COMPONENTS_MAPPING.md** (Section "Custom Hooks")
→ **QUICK_START.md** (Exemple "useCart Hook")

#### Voir les challenges et solutions
→ **MIGRATION_ANALYSIS.md** (Section "Challenges & Solutions")

---

## 📊 Statistiques du projet source

### Pages à migrer
- **Total:** 10 pages principales
- **Complexité haute:** 3 pages (Product Detail, Cart, Register)
- **Complexité moyenne:** 4 pages (Home, Product List, Profile, Orders)
- **Complexité basse:** 3 pages (Login, Wishlist, Promotions)

### Composants à créer
- **Total:** 20+ composants React
- **Layout:** 4 composants
- **Home:** 2 composants
- **Product:** 10 composants
- **Cart:** 3 composants
- **Shared:** 4 composants

### Fichiers Twig source
- **Total:** 35 fichiers .twig
- **Templates de pages:** 10 fichiers
- **Composants:** 20 fichiers
- **Tabs produit:** 4 fichiers
- **Macros:** 1 fichier

### Technologies
- **Frontend actuel:** Symfony + Twig + Alpine.js + Stimulus
- **Frontend cible:** Next.js 14 + React + TypeScript + Tailwind
- **Styling:** Tailwind CSS (conservé)
- **Fonts:** Playfair Display + Inter (conservées)
- **Icons:** Font Awesome 6 (à migrer vers @fortawesome/react)

---

## ⏱️ Estimation temps de migration

**Durée totale:** 15-20 jours (3-4 semaines)

**Par phase:**
- Phase 1 (Foundation): 2-3 jours
- Phase 2 (Homepage): 2-3 jours
- Phase 3 (Product Pages): 3-4 jours
- Phase 4 (Cart & Wishlist): 2-3 jours
- Phase 5 (Authentication): 2-3 jours
- Phase 6 (User Pages): 1-2 jours
- Phase 7 (Shared Components): 1-2 jours
- Phase 8 (Optimization): 2-3 jours

---

## 🔗 Liens utiles

### Documentation externe
- [Next.js 14 App Router](https://nextjs.org/docs/app)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Query](https://tanstack.com/query/latest/docs/react/overview)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev/)
- [Framer Motion](https://www.framer.com/motion/)

### Projets source
- **Symfony source:** `/Users/bricepeyrat/Project/coffee`
- **Next.js target:** `/Users/bricepeyrat/Project/claude-coffee/frontend`

---

## 📋 Checklist documents

- [x] MIGRATION_PLAN.json - Plan complet JSON
- [x] MIGRATION_ANALYSIS.md - Analyse détaillée
- [x] COMPONENTS_MAPPING.md - Mapping composants
- [x] QUICK_START.md - Guide démarrage rapide
- [x] MIGRATION_INDEX.md - Ce fichier (index)

---

## 🎨 Design Tokens (Rappel)

### Couleurs principales
```
noel-red:    #8B0000
warm-brown:  #6B4423
gold:        #D4AF37
cream:       #FFF8DC
charcoal:    #2C2C2C
```

### Polices
```
Serif:  Playfair Display (titres)
Sans:   Inter (texte)
```

### Formes organiques
```
organic-shape: border-radius: 60% 40% 40% 20%
organic-card:  border-radius: 20px 40px 20px 40px
```

---

## 💡 Conseils

1. **Lire d'abord:** MIGRATION_ANALYSIS.md pour vue d'ensemble
2. **Référence code:** COMPONENTS_MAPPING.md pendant le dev
3. **Setup initial:** Suivre QUICK_START.md étape par étape
4. **Données structurées:** MIGRATION_PLAN.json pour scripts/outils
5. **Suivre les phases:** Respecter l'ordre des phases (Foundation → Homepage → Products → etc.)
6. **Tester régulièrement:** Après chaque composant créé
7. **Commiter souvent:** Git commits après chaque feature complétée

---

## ❓ FAQ

**Q: Par où commencer ?**
A: Lire MIGRATION_ANALYSIS.md puis suivre QUICK_START.md pour le setup.

**Q: Comment convertir un composant Twig ?**
A: Chercher dans COMPONENTS_MAPPING.md, copier l'interface TypeScript et le code React.

**Q: Quelles dépendances installer ?**
A: Voir QUICK_START.md section "Installation initiale".

**Q: Comment gérer le state du panier ?**
A: Utiliser le hook `useCart` documenté dans QUICK_START.md et COMPONENTS_MAPPING.md.

**Q: Où trouver les couleurs Tailwind custom ?**
A: QUICK_START.md section "Configuration Tailwind".

**Q: Comment gérer l'authentification ?**
A: Voir MIGRATION_ANALYSIS.md section "Authentication" et QUICK_START.md section "Configuration API Client".

---

**Dernière mise à jour:** 24 novembre 2025
**Version:** 1.0
**Statut:** Prêt pour migration ✅
