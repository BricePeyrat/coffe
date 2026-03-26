# DESIGN PROPOSALS - La Brulerie
## Propositions de Redesign UX/UI

**Date:** 18 Fevrier 2026
**Auteur:** Maxime Delarue - Senior UX/UI Designer
**Contexte:** E-commerce cafe/the premium - Next.js 14 + Tailwind CSS

---

## Table des matieres

1. [References & Inspirations par page](#1-references--inspirations)
2. [Fiche Produit - Redesign Above-the-Fold (URGENT)](#2-fiche-produit--redesign-above-the-fold)
3. [Homepage - Deux directions de redesign](#3-homepage--propositions-de-redesign)
4. [Notre Histoire - Layout immersif](#4-notre-histoire--layout-immersif)
5. [Problemes communs a resoudre](#5-problemes-communs-a-resoudre)

---

## 1. REFERENCES & INSPIRATIONS

### 1.1 Fiche Produit

#### Reference A : Blue Bottle Coffee (bluebottlecoffee.com)
**Ce qu'il faut copier/adapter :**
- Layout 50/50 strict : image a gauche, info a droite, tout visible sans scroll
- Image produit sur fond blanc/neutre, pas de decoratif inutile, avec un aspect-ratio carre
- Info produit extremement condensee : nom, sous-titre (origine + process), prix, selecteur de poids (boutons radio inline), CTA -- le tout en ~400px de hauteur
- La description longue, les notes de degustation et le storytelling sont SOUS le fold, dans des sections depliables
- CTA "Add to Cart" en pleine largeur, couleur forte contrastee (bleu electrique chez eux, on utilisera caramel/copper)
- Le selecteur de format (poids) utilise des boutons pills horizontaux, pas un dropdown ni une liste verticale

**Adaptation pour La Brulerie :** Garder ce split 50/50 en desktop. Remplacer le bleu par notre gradient caramel/copper. Garder les informations techniques (torrefaction, altitude) dans les accordeons sous le fold. Ne PAS tout montrer d'un coup.

#### Reference B : Verve Coffee Roasters (vervecoffee.com)
**Ce qu'il faut copier/adapter :**
- Page produit ultra-condensee : le hero produit fait 500px max de haut en incluant TOUT (image + info + CTA)
- Pas de breadcrumb visible sur mobile (gaspillage d'espace -- un bouton retour suffit)
- Les notes de degustation sont affichees en chips inline directement sous le nom (pas dans une section separee)
- Le prix est GROS et aligne avec le CTA sur la meme ligne
- Les selecteurs de format sont des boutons rectangulaires en grille horizontale avec le prix affiche dans chaque bouton
- Reassurance (livraison, retours) en une seule ligne sous le CTA, pas dans un bloc separe

**Adaptation pour La Brulerie :** Reprendre le principe du CTA toujours visible. Sur mobile, condenser en empilant verticalement mais en gardant le CTA dans le premier viewport. Afficher 2-3 notes aromatiques en chips inline.

#### Reference C : Palais des Thes (palaisdesthes.com)
**Ce qu'il faut copier/adapter :**
- Systeme d'onglets sous la fiche produit (Description / Conseils de preparation / Avis) au lieu d'accordeons -- plus lisible, mieux organise
- Barre de reassurance horizontale compacte (livraison, echantillons offerts, paiement securise) -- 40px de haut seulement
- Image produit avec vignettes en dessous disposees en grille (pas en carousel)
- Notation etoiles visible des le premier ecran, integree juste sous le nom
- Le format (poids) est un selector inline avec prix dynamique a cote
- Cross-sell "Vous aimerez aussi" directement sous les onglets, pas perdu dans le footer

**Adaptation pour La Brulerie :** Reprendre les onglets plutot que les accordeons pour la version desktop. Conserver les accordeons uniquement pour mobile. Placer les recommandations juste apres la fiche detaillee.

---

### 1.2 Homepage

#### Reference A : Counter Culture Coffee (counterculturecoffee.com)
**Ce qu'il faut copier/adapter :**
- Style editorial : grandes photos lifestyle plein écran avec texte overlay
- Hero changeant avec mise en avant de l'origine du mois -- EXACTEMENT ce qu'on a deja mais en mieux execute
- Typographie serif forte pour les titres, sans-serif pour le corps
- Sections avec des fonds de couleur alternees qui creent un rythme visuel fort
- Newsletter integree de maniere fluide, pas dans un bloc isole

#### Reference B : Stumptown Coffee (stumptowncoffee.com)
**Ce qu'il faut copier/adapter :**
- Hero compact (40vh) avec video ou image animee subtile
- Grille de produits visible DES LE PREMIER ECRAN (pas apres 3 sections de blabla)
- Navigation par categorie en "chips" horizontaux scrollables
- Couleurs terre et textures organiques qui renforcent l'identite artisanale

#### Reference C : Mariage Freres (mariagefreres.com)
**Ce qu'il faut copier/adapter :**
- Identite visuelle luxe : fond noir/sombre, typographie doree
- Immersion totale dans l'univers de la marque des la premiere seconde
- Categories presentees comme des "collections" avec mise en scene premium
- Animation subtile au scroll (pas de parallax agressif, juste du fade-in progressif)

---

### 1.3 Notre Histoire

#### Reference A : Ceremony Coffee Roasters (ceremonycoffee.com)
**Ce qu'il faut copier/adapter :**
- Storytelling lineaire avec alternance texte/image plein ecran
- Photos authentiques de l'atelier, des producteurs, des voyages d'origine
- Timeline visuelle sur le cote gauche qui progresse au scroll
- Chiffres cles integres dans le flow du texte, pas dans des blocs separes

#### Reference B : Bellocq Tea Atelier (bellocq.com)
**Ce qu'il faut copier/adapter :**
- Mise en scene photographique exceptionnelle -- chaque image raconte une histoire
- Layout asymetrique : images de tailles differentes creent du dynamisme
- Palette restreinte (noir, blanc, or) pour un impact maximum
- Espacement genereux entre les sections -- le contenu respire

---

## 2. FICHE PRODUIT -- REDESIGN ABOVE-THE-FOLD

### 2.1 Diagnostic du probleme actuel

**Audit du premier ecran (viewport 1440x900) :**

```
ETAT ACTUEL - Ce que l'utilisateur voit sans scroller :
+----------------------------------------------------------+
| Header sticky (sticky top-0, ~72px avec py-4)            | 72px
+----------------------------------------------------------+
| Breadcrumb (mb-8 = 32px + contenu ~20px + mb-8)          | 84px
+----------------------------------------------------------+
|                          |                                |
|   IMAGE PRODUIT          |  Nom produit (text-3xl/4xl)    |
|   h-[450px]              |  Rating                        |
|   (+padding container)   |  Origine / Torrefaction        |
|                          |  Notes aromatiques             |
|                          |                                |
|   450px                  |  ...le prix commence           |
|                          |     a apparaitre ici...        |
|                          |                                |
+----------------------------------------------------------+
  TOTAL = 72 + 84 + 450 = 606px
  VIEWPORT = 900px
  ESPACE RESTANT = 294px -- insuffisant pour prix + format + CTA
```

**Calcul de l'espace gaspille :**
- Header : 72px (OK, necessaire mais optimisable)
- Breadcrumb + marges : 84px (TROP -- mb-8 en haut + mb-8 en bas = 64px de marges)
- Image : 450px (TROP -- devrait etre max 380px en desktop)
- Total "overhead" avant contenu utile : ~156px gaspilles

**Resultat : le CTA "Ajouter au panier" est a ~750px du haut de page. Sur un ecran 900px, l'utilisateur doit scroller pour le voir. C'est un tueur de conversion.**

Le composant StickyMobileCTA attenua le probleme sur mobile en affichant un CTA fixe en bas apres 400px de scroll, mais :
1. Il n'apparait QU'APRES le scroll (pas au premier regard)
2. Il n'existe PAS en desktop (masque par lg:hidden)
3. L'utilisateur ne voit pas le prix sans scroller sur mobile non plus

---

### 2.2 Layout propose -- Desktop (1440x900)

**Principe : TOUT above the fold. Zero scroll necessaire pour acheter.**

```
LAYOUT PROPOSE - DESKTOP (1440x900)
+------------------------------------------------------------------+
| [Logo]     Cafes  Thes  Produits       [Search] [Fav] [Cart]     | 56px (reduit de 72 a 56)
+------------------------------------------------------------------+
| Accueil > Cafes > Ethiopie Yirgacheffe    (breadcrumb compact)   | 36px (reduit de 84 a 36)
+------------------------------------------------------------------+
|                              |                                    |
|                              |  ETHIOPIE YIRGACHEFFE              |
|                              |  ***** 4.8 (127 avis)             |
|   +--------------------+    |  Ethiopie . Torrefaction legere    |
|   |                    |    |  [Jasmin] [Bergamote] [+2]         |
|   |   IMAGE PRODUIT    |    |                                    |
|   |                    |    |  19.90EUR         pour 250g        |
|   |   aspect-square    |    |  79.60EUR/kg                       |
|   |   max-h-[380px]    |    |                                    |
|   |                    |    |  [250g 19.90] [500g 36.90] [1kg 69] |
|   +--------------------+    |                                    |
|   [o] [o] [o]  miniatures   |  [En stock]                        |
|                              |                                    |
|                              |  [-] 1 [+]  [=== AJOUTER ===]    |
|                              |  [   Ajouter aux favoris    ]     |
|                              |  Livraison gratuite des 50EUR      |
+------------------------------------------------------------------+
  TOTAL = 56 + 36 + 380 + 60(miniatures) + 24(padding) = 556px
  ESPACE INFO DROITE = 900 - 56 - 36 - 32(padding) = 776px
  TOUT RENTRE DANS 900px ? OUI.
```

**Changements cles par rapport a l'actuel :**

| Element | Avant | Apres | Gain |
|---------|-------|-------|------|
| Header height | 72px (py-4) | 56px (py-2.5) | 16px |
| Breadcrumb + marges | 84px (mb-8 x2) | 36px (mb-3, py-2) | 48px |
| Image height | 450px (h-[450px]) | 380px max (max-h-[380px]) | 70px |
| Image miniatures | 80px (p-4 + 64px) | 56px (p-2 + 48px) | 24px |
| **Total gain** | | | **158px** |

---

### 2.3 Layout propose -- Mobile (375x667)

```
LAYOUT PROPOSE - MOBILE (375x667)
+-----------------------------------+
| [<-]   La Brulerie     [Fav][Cart]| 48px
+-----------------------------------+
|                                   |
|  +-----------------------------+  |
|  |       IMAGE PRODUIT         |  |
|  |       aspect-[4/3]          |  |
|  |       max-h-[220px]         |  | 220px
|  |       (swipe pour gallery)  |  |
|  +-----------------------------+  |
|  [o] [o] [o]                      | 8px (dots, pas miniatures)
+-----------------------------------+
|  Ethiopie Yirgacheffe             |
|  ***** 4.8 (127)                  |
|  [Jasmin] [Bergamote]             | 120px
|                                   |
|  19.90EUR  pour 250g              |
+-----------------------------------+
|  [250g 19.90] [500g 36.90]       | 48px
+-----------------------------------+
|  [-] 1 [+]  [=== AJOUTER ===]   | 52px
+-----------------------------------+
|  Livraison gratuite des 50EUR     | 24px
+-----------------------------------+
  TOTAL = 48 + 220 + 8 + 120 + 48 + 52 + 24 = 520px
  VIEWPORT = 667px
  MARGE RESTANTE = 147px -- TOUT RENTRE.
```

**Differences majeures avec l'actuel sur mobile :**
- Pas de breadcrumb sur mobile (bouton retour suffit)
- Image reduite a 220px max (au lieu de 450px)
- Dots indicateurs au lieu de miniatures (economie de 40px)
- Format en boutons pills horizontaux, pas en liste verticale
- CTA visible dans le premier viewport -- PLUS BESOIN DU STICKY CTA MOBILE

---

### 2.4 Code de reference -- Structure HTML + Tailwind

```tsx
{/* ========= PRODUCT ABOVE THE FOLD ========= */}
<div className="container mx-auto px-4 lg:px-6 py-3 lg:py-4">

  {/* Breadcrumb -- desktop only, compact */}
  <nav className="hidden lg:flex items-center gap-2 text-xs text-muted mb-3">
    <Link href="/">Accueil</Link>
    <span>/</span>
    <Link href="/products?type=coffee">Cafes</Link>
    <span>/</span>
    <span className="text-espresso">{product.name}</span>
  </nav>

  {/* Mobile: back button only */}
  <button
    onClick={() => router.back()}
    className="lg:hidden flex items-center gap-2 text-sm text-muted mb-2"
  >
    <i className="fas fa-arrow-left"></i>
    Retour
  </button>

  {/* Main grid */}
  <div className="grid lg:grid-cols-2 gap-6 lg:gap-10">

    {/* LEFT: Image */}
    <div>
      <div className="bg-white rounded-2xl overflow-hidden shadow-soft">
        <div className="relative h-[220px] lg:h-auto lg:aspect-square lg:max-h-[380px]">
          {/* Image principale */}
          <Image
            src={product.images[selectedImage]}
            alt={product.name}
            fill
            className="object-contain p-4 lg:p-6"
            priority
          />
          {/* Badges en position absolue */}
          <div className="absolute top-3 left-3 flex gap-2">
            {isBio && <span className="badge-bio">BIO</span>}
            {isBestseller && <span className="badge-bestseller">Bestseller</span>}
          </div>
        </div>

        {/* Desktop: miniatures */}
        <div className="hidden lg:flex gap-1.5 justify-center p-2 border-t border-border">
          {product.images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`w-12 h-12 rounded-lg overflow-hidden ${
                selectedImage === i ? 'ring-2 ring-caramel' : ''
              }`}
            >
              <Image src={img} alt="" width={48} height={48} className="object-contain" />
            </button>
          ))}
        </div>
      </div>

      {/* Mobile: dots indicators */}
      {product.images.length > 1 && (
        <div className="flex lg:hidden justify-center gap-1.5 mt-2">
          {product.images.map((_, i) => (
            <span
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                selectedImage === i ? 'bg-caramel' : 'bg-border'
              }`}
            />
          ))}
        </div>
      )}
    </div>

    {/* RIGHT: Product info + CTA */}
    <div className="lg:sticky lg:top-16">

      {/* Nom */}
      <h1 className="font-display text-2xl lg:text-3xl text-espresso mb-1.5">
        {product.name}
      </h1>

      {/* Rating inline */}
      {product.ratingsCount > 0 && (
        <div className="flex items-center gap-2 mb-2">
          <div className="flex text-amber-400 text-sm">
            {'*****'.split('').map((_, i) => (
              <span key={i} className={i < Math.round(rating) ? '' : 'text-gray-300'}>
                *
              </span>
            ))}
          </div>
          <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
          <a href="#avis" className="text-xs text-muted hover:text-caramel">
            ({product.ratingsCount} avis)
          </a>
        </div>
      )}

      {/* Meta inline : Origine + Torrefaction */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted mb-2">
        {product.origin && (
          <span className="flex items-center gap-1">
            <i className="fas fa-map-marker-alt text-caramel text-xs"></i>
            {product.origin}
          </span>
        )}
        {product.roastLevel && (
          <span className="flex items-center gap-1">
            <i className="fas fa-fire text-caramel text-xs"></i>
            {ROAST_LEVEL_LABELS[product.roastLevel]}
          </span>
        )}
      </div>

      {/* Notes aromatiques -- chips inline, max 2 + overflow */}
      {product.flavorNotes.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {product.flavorNotes.slice(0, 2).map((note, i) => (
            <span key={i} className="px-2.5 py-1 rounded-full text-xs font-medium bg-espresso text-white">
              {note}
            </span>
          ))}
          {product.flavorNotes.length > 2 && (
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-crema text-muted">
              +{product.flavorNotes.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Prix */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="price-tag text-3xl text-caramel">{calculatedPrice}EUR</span>
        <span className="text-xs text-muted">
          pour {selectedWeight === 'unit' ? "l'unite" : selectedWeight}
        </span>
      </div>
      {!isUnitProduct && (
        <span className="text-xs text-muted mb-3 block">
          {pricePerKg}EUR/kg
        </span>
      )}

      {/* Format selector -- horizontal pills */}
      {availablePackagings.length > 0 && (
        <div className="flex gap-2 mb-3">
          {availablePackagings.map((opt) => (
            <button
              key={opt.weight}
              onClick={() => setSelectedWeight(opt.weight)}
              className={`flex-1 py-2.5 px-3 rounded-xl border-2 text-center transition-all ${
                selectedWeight === opt.weight
                  ? 'border-espresso bg-espresso text-white'
                  : 'border-border bg-white hover:border-caramel/50'
              }`}
            >
              <span className="block text-sm font-semibold">{opt.label}</span>
              <span className={`block text-xs ${
                selectedWeight === opt.weight ? 'text-white/70' : 'text-muted'
              }`}>{getVariantPrice(opt.weight)}EUR</span>
            </button>
          ))}
        </div>
      )}

      {/* Stock indicator -- compact */}
      <div className="flex items-center gap-1.5 text-xs mb-3">
        <span className={`w-1.5 h-1.5 rounded-full ${
          selectedPackagingStock > 5 ? 'bg-emerald-500' :
          selectedPackagingStock > 0 ? 'bg-amber-500 animate-pulse' :
          'bg-red-500'
        }`}></span>
        <span className={
          selectedPackagingStock > 5 ? 'text-emerald-700' :
          selectedPackagingStock > 0 ? 'text-amber-700' :
          'text-red-600'
        }>
          {selectedPackagingStock > 5 ? 'En stock' :
           selectedPackagingStock > 0 ? `Plus que ${selectedPackagingStock}` :
           'Rupture'}
        </span>
      </div>

      {/* Quantity + CTA */}
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center bg-crema border border-border rounded-full">
          <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="w-10 h-10 flex items-center justify-center">
            <i className="fas fa-minus text-xs"></i>
          </button>
          <span className="w-8 text-center font-bold text-sm">{quantity}</span>
          <button onClick={() => setQuantity(q => Math.min(stock, q+1))} className="w-10 h-10 flex items-center justify-center">
            <i className="fas fa-plus text-xs"></i>
          </button>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="btn-primary flex-1 py-3"
        >
          <i className="fas fa-shopping-bag"></i>
          Ajouter au panier
        </button>
      </div>

      {/* Favoris + reassurance -- compact */}
      <button className="btn-secondary w-full py-2.5 text-sm mb-2">
        <i className="far fa-heart"></i>
        Ajouter aux favoris
      </button>
      <p className="text-xs text-muted flex items-center gap-1.5">
        <i className="fas fa-truck text-caramel"></i>
        Livraison gratuite des 50EUR . Expedition sous 24-48h
      </p>

    </div>
  </div>
</div>
```

### 2.5 Modifications CSS a appliquer

```css
/* Header plus compact sur page produit */
.product-page header .container {
  padding-top: 0.625rem;    /* py-2.5 au lieu de py-4 */
  padding-bottom: 0.625rem;
}

/* Image produit responsive */
.product-image-container {
  height: 220px;            /* mobile */
}
@media (min-width: 1024px) {
  .product-image-container {
    height: auto;
    aspect-ratio: 1/1;
    max-height: 380px;
  }
}

/* Format selector horizontal */
.format-selector {
  display: flex;
  gap: 0.5rem;
}
.format-selector button {
  flex: 1;
  min-width: 0;
}
```

### 2.6 Checklist de validation -- Fiche Produit

**Above-the-fold (1440x900) :**
- [ ] Nom du produit visible
- [ ] Note/etoiles visible
- [ ] Origine + torrefaction visible
- [ ] Au moins 2 notes aromatiques visible
- [ ] Prix visible (en grand)
- [ ] Selecteur de format visible
- [ ] Indicateur stock visible
- [ ] CTA "Ajouter au panier" visible SANS SCROLLER
- [ ] Bouton favoris visible
- [ ] Reassurance livraison visible

**Above-the-fold (375x667 mobile) :**
- [ ] Image produit visible (reduite)
- [ ] Nom du produit visible
- [ ] Prix visible
- [ ] Au moins un selecteur de format visible
- [ ] CTA "Ajouter au panier" visible SANS SCROLLER
- [ ] Pas de sticky CTA necessaire (tout rentre)

---

## 3. HOMEPAGE -- PROPOSITIONS DE REDESIGN

### Diagnostic de l'actuel

La homepage actuelle a une bonne base (hero, categories, bestsellers, story, newsletter) mais souffre de plusieurs problemes :

1. **Hero trop generique** : h-[50vh] min-h-[400px] avec du texte sur image sombre -- ca pourrait etre n'importe quel site
2. **Sections trop uniformes** : memes paddings (py-24), memes structures grid lg:grid-cols-2, memes couleurs -- monotone
3. **Above the fold gaspille** : le hero fait 400-550px, les category cards commencent a ~550px. Sur un ecran 900px, on voit juste le hero + le debut des categories. Les produits ne sont visibles qu'apres ~1200px de scroll.
4. **Trust badges isoles** : section dediee de 96px juste pour 3 icones -- gaspillage
5. **Sections "Origine du mois" x2 (cafe + the)** : chacune fait 600px+ de haut. Repetitif.
6. **Section "Savoir-faire" et "Subscription"** : contenu pauvre, surtout des placeholders

```
SCROLL MAP ACTUEL :
0px    -- Header
72px   -- Hero (400-550px)
550px  -- Category Cards (cafe/the) -- 2 colonnes
850px  -- Trust Badges
950px  -- Origine du mois CAFE (600px)
1550px -- Origine du mois THE (600px)
2150px -- BESTSELLERS <-- TROP BAS ! Les produits devraient etre plus haut
2700px -- Story section
3200px -- Subscription CTA
3500px -- Testimonials
4000px -- Newsletter
4200px -- Footer
```

**Probleme principal : les produits (bestsellers) sont a 2150px. L'utilisateur doit scroller 2.4 viewports avant de voir un seul produit a acheter.**

---

### Direction A : "Editorial Premium" (Style Counter Culture / Stumptown)

**Philosophie :** Un magazine du cafe. Grandes images, typographie expressive, rythme visuel fort avec des ruptures de couleur. L'identite de marque est le heros -- les produits emergent de l'histoire.

#### Structure des sections (dans l'ordre)

```
DIRECTION A - EDITORIAL PREMIUM
+================================================================+
|  PROMO BANNER (si actif)                                       | 40px
+================================================================+
|  HEADER                                                        | 56px
+================================================================+
|                                                                |
|  HERO EDITORIAL                                                |
|  - Fond : image lifestyle plein ecran (cafe servi en atelier)  |
|  - Overlay gradient sombre a gauche                            |
|  - Texte : titre serif XXL + sous-titre + CTA                 |
|  - HAUTEUR : 50vh max, min 380px, max 480px                   |
|  - Trust badges INTEGRES dans le hero (barre en bas)           |
|    "Torrefie a la commande | Livraison 24-48h | Commerce eq." |
|                                                                | ~450px
+================================================================+
|                                                                |
|  CATEGORIES + PRODUITS INLINE                                  |
|  Layout : 3 colonnes                                           |
|  Chaque colonne = une categorie (Cafe / The / Coffrets)       |
|  Image de categorie + 2 produits empiles dessous               |
|  Les produits sont visibles DANS le premier scroll !           |
|                                                                | ~500px
+================================================================+
|                                                                |
|  ORIGINE DU MOIS (une seule, pas deux)                        |
|  - Split 50/50 avec image grand format                         |
|  - Alterner cafe/the chaque mois ou afficher les 2            |
|    en side-by-side sur desktop                                 |
|  - CTA direct vers le produit                                  |
|                                                                | ~400px
+================================================================+
|                                                                |
|  BESTSELLERS                                                   |
|  - Grille 4 colonnes desktop / 2 colonnes mobile              |
|  - Cards produit compacts (aspect-[3/4])                       |
|  - Max 8 produits                                              |
|  - CTA "Voir tous les produits"                                |
|                                                                | ~500px
+================================================================+
|                                                                |
|  STORYTELLING BAND                                             |
|  - Fond espresso (dark)                                        |
|  - Citation + stats + CTA "Notre Histoire"                     |
|  - Image atelier en split ou overlay                           |
|                                                                | ~350px
+================================================================+
|                                                                |
|  TESTIMONIAL + NEWSLETTER (combines)                           |
|  - Avis client mis en avant (1 seul, grand)                    |
|  - Newsletter en CTA secondaire inline                         |
|                                                                | ~300px
+================================================================+
|  FOOTER                                                        |
+================================================================+
```

**Above the fold (900px) :** Header (56) + Hero avec trust integre (450) + debut Categories/Produits (394px visibles) = les produits sont visibles des le premier ecran.

#### Style visuel
- **Typographie :** DM Serif Display en TRES grand pour les titres (text-5xl a text-7xl). Inter en light/regular pour le corps.
- **Couleurs :** Fond crema (#F7F5F3) dominant. Sections alternees avec espresso (#1A1A1A) et blanc. Le caramel (#C4956A) uniquement pour les CTAs et accents.
- **Contrastes forts :** pas de sections grises ternes. Ou c'est clair (crema/blanc), ou c'est sombre (espresso/roast).

#### Traitement des images
- Hero : image lifestyle (pas de produit detourne) en plein ecran avec overlay gradient
- Categories : images ambiancees (grains dans un bol, feuilles de the, coffret ouvert)
- Produits : fond neutre crema, produit detourne au centre
- Origine du mois : photo du terroir/de la ferme/du producteur

#### CTAs
- **Primaire (hero) :** btn-primary-lg avec fleche -- "Decouvrir la selection"
- **Secondaire (categories) :** btn-dark compact -- "Explorer les cafes"
- **Tertiaire (origines) :** btn-secondary avec bordure -- "En savoir plus"
- **Newsletter :** input + bouton inline, pas de section dediee geante

---

### Direction B : "Minimal Premium" (Style Blue Bottle / Aesop)

**Philosophie :** Le produit est roi. Tout le superflu est elimine. Whitespace genereuxcomme signe de luxe. L'interface est aussi pure que le cafe qu'on vend. Chaque element a une raison d'etre.

#### Structure des sections (dans l'ordre)

```
DIRECTION B - MINIMAL PREMIUM
+================================================================+
|  PROMO BANNER (si actif, discret)                              | 36px
+================================================================+
|  HEADER (plus minimal, logo centre)                            | 52px
+================================================================+
|                                                                |
|  HERO MINIMAL                                                  |
|  - Fond blanc/crema uni (PAS d'image hero)                     |
|  - Texte centre : "Cafes torrefies a la commande"              |
|  - Sous-titre en muted                                         |
|  - 2 CTAs : "Cafes" | "Thes"                                  |
|  - Trust badges sous les CTAs en texte simple                  |
|  - HAUTEUR : 280px max                                         |
|                                                                | 280px
+================================================================+
|                                                                |
|  GRILLE PRODUITS (PAS de categories d'abord)                   |
|  - Directement les produits !                                  |
|  - Grille 4 colonnes (desktop)                                 |
|  - Filtres inline en haut : [Tout] [Cafe] [The] [Coffrets]    |
|  - Cards ultra-clean : image + nom + prix                      |
|  - Pas de badges, pas de descriptions                          |
|  - 8 produits affiches                                         |
|                                                                | ~550px
+================================================================+
|                                                                |
|  MISE EN AVANT (1 produit vedette)                             |
|  - Image grand format a gauche                                 |
|  - Texte minimaliste a droite                                  |
|  - CTA direct "Ajouter au panier" (pas juste "Decouvrir")     |
|                                                                | ~400px
+================================================================+
|                                                                |
|  NOTRE ENGAGEMENT                                              |
|  - 3 colonnes, icones + texte court                            |
|  - "Source directe" / "Torrefie frais" / "Livraison rapide"   |
|  - Pas de section entiere -- juste un bandeau                  |
|                                                                | ~120px
+================================================================+
|                                                                |
|  NEWSLETTER (ultra compact)                                    |
|  - Une ligne : texte + input + bouton                          |
|                                                                | ~80px
+================================================================+
|  FOOTER (compact)                                              |
+================================================================+
```

**Above the fold (900px) :** Header (52) + Hero (280) + debut grille produits (568px visibles) = 4 a 8 produits visibles des le premier ecran. Le scroll est minimal.

**Total page height : ~1500px maximum. C'est 3x moins que l'actuel.**

#### Style visuel
- **Typographie :** DM Serif Display en tailles moderees (text-3xl max). Inter weight 400 pour tout le reste. Tout en minuscules sauf le logo.
- **Couleurs :** Fond blanc pur (#FFFFFF) dominant, pas crema. Le crema devient le fond des cards produit. Le caramel est le SEUL accent de couleur. Noir pour le texte. C'est tout. 3 couleurs max.
- **Espacement :** Beaucoup de whitespace. py-16 minimum entre sections. Mais les elements DANS une section sont serres et efficaces.

#### Traitement des images
- PAS de hero image (le texte suffit -- comme Blue Bottle)
- Produits : photos professionnelles sur fond crema uni, eclairage doux, ombres legeres
- Mise en avant : image lifestyle mais sobre (une tasse, un paquet, lumiere naturelle)
- Pas de photos de fermes/producteurs sur la homepage (ca va dans "Notre Histoire")

#### CTAs
- **Primaire :** fond caramel, texte blanc, coins arrondis mais pas full rounded (rounded-lg, pas rounded-full) -- plus premium, moins playful
- **Secondaire :** texte caramel souligne au hover, pas de fond
- **Sur les cards :** PAS de bouton "Ajouter au panier" au hover. Juste le clic sur la card mene a la fiche produit. Simplicite.

---

### Comparaison rapide des deux directions

| Critere | Direction A (Editorial) | Direction B (Minimal) |
|---------|------------------------|----------------------|
| **Personnalite** | Forte, chaleureuse, artisanale | Sobre, luxueuse, epuree |
| **Temps avant de voir un produit** | ~500px (dans la section categories) | ~340px (immediatement apres le hero) |
| **Nombre de sections** | 7 | 5 |
| **Hauteur totale estimee** | ~3000px | ~1500px |
| **Identite visuelle** | Photos, couleurs, textures | Whitespace, typographie, product photos |
| **Cible** | Amateurs eclaires, curieux | Connaisseurs, clients premium |
| **Risque** | Peut sembler charge si mal execute | Peut sembler vide si produits pas assez beaux |
| **Conversion** | Bonne -- beaucoup de CTAs contextuels | Excellente -- chemin vers l'achat tres court |

**Recommandation :** La Direction B (Minimal Premium) est plus risquee mais plus differenciante. La Direction A est plus sure. Si les photos produit sont de haute qualite (fond neutre, eclairage pro), privilegier la B. Sinon, la A masquera mieux des visuels imparfaits.

---

## 4. NOTRE HISTOIRE -- LAYOUT IMMERSIF

### Diagnostic de l'actuel

La page "Notre Histoire" a un excellent contenu textuel (ton personnel, storytelling en 5 chapitres) mais le layout est monotone :
- Hero identique a la homepage (meme image, meme overlay)
- Texte en colonne unique max-w-3xl sur toute la page
- 2 images seulement, TOUTES LES DEUX identiques (meme URL uxpilot)
- Aucune rupture visuelle entre les chapitres
- Les chiffres (247 lots rates, 18 mois sans salaire) sont dans des cards generiques
- Le footer est une version reduite/differente du footer homepage -- inconsistance

### Proposition : Layout immersif avec storytelling visuel

```
LAYOUT PROPOSE - NOTRE HISTOIRE
+=================================================================+
|  HEADER (identique aux autres pages -- composant partage)       |
+=================================================================+
|                                                                 |
|  HERO IMMERSIF                                                  |
|  - Image plein ecran (atelier de torrefaction, pas generique)  |
|  - Overlay gradient du bas vers le haut                        |
|  - Titre centré : "On m'a dit que c'etait impossible."         |
|  - Sous-titre : la citation du collegue                        |
|  - Fleche animee vers le bas (invite au scroll)                |
|  - HAUTEUR : 70vh mobile, 60vh desktop                         |
|                                                                 |
+=================================================================+
|                                                                 |
|  CHAPITRE 1 - LE DECLIC                                        |
|  Layout : texte a gauche (60%), image a droite (40%)           |
|  Image : photo d'un open space / bureau triste (contraste)     |
|  Texte : le recit du declic                                    |
|  Citation dans un bloc lateral avec barre caramel              |
|                                                                 |
+=================================================================+
|                                                                 |
|  TRANSITION VISUELLE                                            |
|  - Image plein ecran : avion / carte du monde / valise         |
|  - Texte overlay : "3 mois plus tard, j'etais en Ethiopie"    |
|  - Effet parallax SUBTIL (translateY au scroll, max 30px)      |
|                                                                 |
+=================================================================+
|                                                                 |
|  CHAPITRE 2 - LA REVELATION                                    |
|  Layout : image a gauche (40%), texte a droite (60%)           |
|  Image : montagnes Yirgacheffe / ceremonie du cafe             |
|  Texte : la premiere gorgee                                    |
|  Note de degustation en chips comme sur la fiche produit       |
|                                                                 |
+=================================================================+
|                                                                 |
|  CHAPITRE 3 - L'EPREUVE                                        |
|  Layout : fond espresso (dark), texte blanc                    |
|  Chiffres en GRAND inline avec le texte                        |
|  "247 lots rates. 18 mois sans salaire. 1 reve."              |
|  Image : photo du garage / premier torrefacteur                |
|                                                                 |
+=================================================================+
|                                                                 |
|  TIMELINE VISUELLE (nouvelle section)                          |
|  Barre verticale avec nodes circulaires                        |
|  2019 : Declic                                                 |
|  2020 : Premier voyage Ethiopie                                |
|  2021 : Premier torrefacteur dans un garage                    |
|  2022 : Ouverture du site en ligne                             |
|  2023 : 1000 premiers clients                                  |
|  2024 : L'atelier parisien                                     |
|  Design : chaque node a une petite image + texte court         |
|                                                                 |
+=================================================================+
|                                                                 |
|  CHAPITRE 4 - LA MISSION                                       |
|  Layout : texte centre, largeur etroite (max-w-2xl)            |
|  Les 4 valeurs en cards 2x2 (fond espresso, texte blanc)      |
|  -- deja bien fait dans l'actuel, conserver tel quel           |
|                                                                 |
+=================================================================+
|                                                                 |
|  CHAPITRE 5 - L'INVITATION + CTA                               |
|  Layout : fond crema, texte centre                             |
|  Texte personnel adresse au lecteur                            |
|  CTA double : "Decouvrir nos cafes" | "Explorer nos thes"     |
|  Le P.S. en texte petit italic                                 |
|                                                                 |
+=================================================================+
|  FOOTER (composant partage)                                    |
+=================================================================+
```

### Points d'amelioration specifiques

**1. Images -- URGENT : remplacer les placeholders**

L'actuel utilise la meme image 2 fois :
```
https://storage.googleapis.com/uxpilot-auth.appspot.com/a5eb8ffbd0-91a7bbad48d529fe8de0.png
```
Il faut 5-6 images differentes minimum :
- Hero : atelier de torrefaction / torrefacteur en action
- Ch.1 : bureau / open space (contraste avec la suite)
- Transition : paysage Ethiopie / montagnes / plantations
- Ch.2 : ceremonie du cafe / mains tenant des cerises de cafe
- Ch.3 : garage / premier torrefacteur / travail manuel
- Timeline : petites vignettes pour chaque annee

Sources recommandees : Unsplash collections "coffee origin", "coffee roasting", "ethiopia landscape". Ou mieux : shooting photo reel si possible.

**2. Alternance des layouts texte/image**

L'actuel est 100% texte en colonne unique. Proposer :
- Chapitre pair : image a gauche, texte a droite
- Chapitre impair : texte a gauche, image a droite
- Transitions : image plein ecran avec texte overlay

Code de la structure alternee :
```tsx
{/* Chapitre avec image a droite */}
<section className="py-16 lg:py-24">
  <div className="container mx-auto px-6">
    <div className="grid lg:grid-cols-5 gap-8 lg:gap-16 items-center">
      <div className="lg:col-span-3">
        {/* Texte */}
      </div>
      <div className="lg:col-span-2">
        <div className="aspect-[3/4] rounded-2xl overflow-hidden">
          <Image src="..." alt="..." fill className="object-cover" />
        </div>
      </div>
    </div>
  </div>
</section>

{/* Transition plein ecran */}
<section className="relative h-[50vh] flex items-end overflow-hidden">
  <Image src="..." alt="..." fill className="object-cover" />
  <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 to-transparent" />
  <div className="container mx-auto px-6 relative z-10 pb-12">
    <p className="text-white/80 text-sm uppercase tracking-wider mb-2">
      Yirgacheffe, Ethiopie
    </p>
    <h2 className="font-display text-3xl text-white">
      La ou tout a commence
    </h2>
  </div>
</section>
```

**3. Timeline visuelle**

```tsx
<section className="py-16 bg-white">
  <div className="container mx-auto px-6">
    <h2 className="font-display text-3xl text-espresso text-center mb-16">
      Notre parcours
    </h2>
    <div className="relative max-w-2xl mx-auto">
      {/* Ligne verticale */}
      <div className="absolute left-6 lg:left-1/2 top-0 bottom-0 w-px bg-border lg:-translate-x-px" />

      {timeline.map((event, i) => (
        <div key={i} className={`relative flex items-start gap-6 mb-12 ${
          i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
        }`}>
          {/* Node */}
          <div className="absolute left-6 lg:left-1/2 w-3 h-3 rounded-full bg-caramel border-4 border-white shadow -translate-x-1.5 mt-2 z-10" />

          {/* Contenu */}
          <div className={`ml-14 lg:ml-0 lg:w-[calc(50%-2rem)] ${
            i % 2 === 0 ? 'lg:pr-8 lg:text-right' : 'lg:pl-8'
          }`}>
            <span className="text-caramel font-bold text-lg">{event.year}</span>
            <h3 className="font-display text-xl text-espresso mt-1">{event.title}</h3>
            <p className="text-muted text-sm mt-2">{event.description}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
```

**4. Parallax subtil (optionnel)**

Effet simple avec CSS, pas de librairie :
```css
.parallax-section {
  background-attachment: fixed;
  background-position: center;
  background-size: cover;
}

/* Desactiver sur mobile (performance) */
@media (max-width: 768px) {
  .parallax-section {
    background-attachment: scroll;
  }
}

/* Respecter les preferences utilisateur */
@media (prefers-reduced-motion: reduce) {
  .parallax-section {
    background-attachment: scroll;
  }
}
```

---

## 5. PROBLEMES COMMUNS A RESOUDRE

### 5.1 Header et Footer dupliques dans chaque page

**Probleme actuel :**
Le header et le footer sont COPIES dans chaque composant de page :
- `app/page.tsx` : header complet (lignes 117-248) + footer (lignes 770-828)
- `app/notre-histoire/page.tsx` : header different (lignes 31-70) + footer different (lignes 373-393)
- `app/product/[id]/ProductDetailClient.tsx` : header encore different (lignes 305-347)

Consequences :
- Le header de Notre Histoire dit "La Brulerie" (sans accent) alors que les autres disent "La Brulerie" (avec accent)
- Le footer de Notre Histoire est une version simplifiee, il manque l'adresse, les liens legaux
- Toute modification du header doit etre faite N fois
- Le menu mobile n'existe que sur la homepage

**Solution :** Extraire dans des composants partages.

```
frontend/components/
  layout/
    Header.tsx        -- Header unifie avec menu mobile
    Footer.tsx        -- Footer unifie avec tous les liens
    PromoBanner.tsx   -- Banniere promo conditionnelle
    Layout.tsx        -- Wrapper qui combine les 3
```

**Implementation dans layout.tsx :**
```tsx
// app/layout.tsx -- version amelioree
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <MaintenanceGuard>
          <Header />
          <main>{children}</main>
          <Footer />
        </MaintenanceGuard>
      </body>
    </html>
  );
}
```

Note : certaines pages (product, cart, checkout) pourront passer des props pour personnaliser le header (ex: header compact sur la page produit). Utiliser un Context ou des props pour ca.

**Priorite : HAUTE** -- A faire AVANT tout redesign, sinon chaque modification sera multipliee.

---

### 5.2 Images placeholder

**Probleme actuel :**
- La page Notre Histoire utilise 2x la meme image externe (uxpilot-auth.appspot.com)
- La homepage utilise des images externes de fallback
- Les images produit viennent de `localhost:8080` en dev mais les URLs ne sont pas toujours valides en prod

**Solution par priorite :**

1. **Court terme (1 jour)** : Remplacer les images uxpilot par des images Unsplash de qualite :
   - Hero histoire : `https://images.unsplash.com/photo-1495474472287-4d71bcdd2085` (cafe torrefaction)
   - Plantations : `https://images.unsplash.com/photo-1524350876685-274059332603` (paysage cafe)
   - Ceremonie : `https://images.unsplash.com/photo-1461023058943-07fcbe16d735` (preparation cafe)
   - Atelier : `https://images.unsplash.com/photo-1559056199-641a0ac8b55e` (torrefacteur)

2. **Moyen terme (1 semaine)** : Shooting photo professionnel ou achat de photos stock premium sur Shutterstock/Adobe Stock avec licence commerciale

3. **Long terme** : Composant `<OptimizedImage>` qui gere :
   - Fallback si l'image ne charge pas
   - Placeholder blur (blurDataURL)
   - Lazy loading automatique (sauf hero)
   - Redimensionnement cote serveur si l'API le permet

---

### 5.3 Manque d'identite visuelle forte

**Probleme actuel :**
Le site ressemble a un template Tailwind bien execute mais sans personnalite propre. N'importe quel site e-commerce pourrait avoir ce design. Il manque :
- Un element graphique signature (pattern, icone, texture)
- Une utilisation plus affirmee de la typographie serif (DM Serif Display est la mais sous-utilisee)
- Des micro-interactions qui renforcent l'univers "cafe artisanal"

**Solutions concretes :**

**A) Typographie plus expressive**
```css
/* Titres BEAUCOUP plus grands sur la homepage */
.hero-title {
  font-size: clamp(2.5rem, 6vw, 5rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
}

/* Sous-titres avec un poids different */
.section-subtitle {
  font-family: 'Inter', sans-serif;
  font-weight: 300;     /* Light, pas Regular */
  font-size: 1.25rem;
  letter-spacing: 0.01em;
}
```

**B) Pattern/texture signature**
Le pattern `pattern-beans` existe deja dans globals.css mais est tres subtil (opacity 0.03). L'utiliser plus strategiquement :
```css
/* Pattern plus visible sur les fonds clairs */
.pattern-beans-visible {
  background-image: url("data:image/svg+xml,...");
  /* Augmenter opacity a 0.06 */
}

/* Nouveau : grain de cafe comme separateur de section */
.section-divider::before {
  content: '';
  display: block;
  width: 24px;
  height: 24px;
  background: url('/icons/coffee-bean.svg') no-repeat center;
  margin: 0 auto;
  opacity: 0.3;
}
```

**C) Micro-interactions cafe**
```css
/* Hover sur les cards produit : leger "steam" effect */
.product-card::before {
  content: '';
  position: absolute;
  top: -20px;
  left: 50%;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, rgba(196,149,106,0.1) 0%, transparent 70%);
  transform: translateX(-50%) scale(0);
  transition: transform 0.4s ease;
  pointer-events: none;
}
.product-card:hover::before {
  transform: translateX(-50%) scale(2);
}

/* Animation d'ajout au panier : le grain tombe dans le panier */
@keyframes addToCartDrop {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  50% { transform: translateY(-20px) scale(1.2); opacity: 1; }
  100% { transform: translateY(100vh) scale(0.3); opacity: 0; }
}
```

**D) Couleur signature plus affirmee**
Le caramel (#C4956A) est beau mais trop sage. L'utiliser avec plus de confiance :
- Liens actifs en caramel (pas juste hover)
- Prix TOUJOURS en caramel (deja fait, bien)
- Barres de progression en gradient caramel->copper
- Bouton primaire : garder le gradient mais augmenter la shadow glow

---

### 5.4 CTAs non differencies selon le contexte

**Probleme actuel :**
Le fichier globals.css definit bien plusieurs niveaux de CTA (btn-primary, btn-primary-lg, btn-secondary, btn-dark, btn-checkout, btn-add-cart) mais dans la pratique :
- La homepage utilise btn-primary-lg pour le hero ET pour l'abonnement -- meme poids visuel
- "Decouvrir" et "Ajouter au panier" ont le meme style
- Les liens "En savoir plus" et "Acheter maintenant" sont visuellement identiques

**Hierarchie de CTA recommandee :**

| Niveau | Usage | Style | Exemples |
|--------|-------|-------|----------|
| **CTA-1 (Action d'achat)** | Ajouter au panier, Commander, Payer | btn-primary-lg : gradient caramel/copper, grande shadow, grande taille | "Ajouter au panier", "Valider ma commande" |
| **CTA-2 (Navigation principale)** | Explorer une categorie, Voir les produits | btn-dark : fond espresso, texte blanc, taille standard | "Explorer les cafes", "Voir tout" |
| **CTA-3 (Action secondaire)** | Favoris, Partager, En savoir plus | btn-secondary : bordure, fond transparent | "Ajouter aux favoris", "Notre histoire" |
| **CTA-4 (Lien textuel)** | Navigation interne, voir plus | Texte souligne ou avec fleche, pas de fond | "Voir les 127 avis", "Retour aux produits" |

**Regle d'or : UNE SEULE CTA-1 visible a la fois dans le viewport.** Si "Ajouter au panier" est visible, rien d'autre ne doit avoir le meme poids visuel.

---

### 5.5 Recapitulatif des priorites de developpement

| Priorite | Tache | Effort estime | Impact conversion |
|----------|-------|---------------|-------------------|
| **P0** | Extraire Header/Footer en composants | 2-3h | Maintenabilite (bloquant pour la suite) |
| **P0** | Fiche produit : reduire image a max-h-[380px], compacter breadcrumb, format horizontal | 3-4h | CRITIQUE -- CTA visible sans scroll |
| **P1** | Fiche produit : selecteur format en pills horizontaux | 1-2h | Meilleure UX d'achat |
| **P1** | Homepage : remonter les bestsellers (avant les origines du mois) | 1h | Produits visibles plus tot |
| **P1** | Homepage : integrer trust badges dans le hero au lieu d'une section separee | 30min | Gain 96px d'espace |
| **P2** | Notre Histoire : remplacer images placeholder | 1h | Credibilite visuelle |
| **P2** | Notre Histoire : alternance text/image | 2-3h | Engagement lecture |
| **P2** | Homepage : choisir et implementer Direction A ou B | 1-2 jours | Identite de marque |
| **P3** | Timeline visuelle Notre Histoire | 3-4h | Storytelling |
| **P3** | Micro-interactions et identite visuelle renforcee | 1 jour | Differenciation |

---

## Annexes

### A. Viewport de reference

| Device | Largeur | Hauteur | Usage |
|--------|---------|---------|-------|
| iPhone SE | 375px | 667px | Plus petit mobile courant |
| iPhone 14/15 | 390px | 844px | Mobile le plus courant |
| iPad Mini | 768px | 1024px | Tablette |
| MacBook Air 13" | 1440px | 900px | Desktop standard (le plus critique) |
| Desktop Large | 1920px | 1080px | Grand ecran |

### B. Fichiers concernes par les modifications

```
FICHE PRODUIT :
  frontend/app/product/[id]/ProductDetailClient.tsx  (1282 lignes)
  frontend/components/product/StickyMobileCTA.tsx     (97 lignes)

HOMEPAGE :
  frontend/app/page.tsx                               (831 lignes)

NOTRE HISTOIRE :
  frontend/app/notre-histoire/page.tsx                (396 lignes)

COMPOSANTS A CREER :
  frontend/components/layout/Header.tsx               (nouveau)
  frontend/components/layout/Footer.tsx               (nouveau)
  frontend/components/layout/PromoBanner.tsx           (nouveau)

STYLES :
  frontend/app/globals.css                            (705 lignes)
  frontend/tailwind.config.ts                         (122 lignes)

LAYOUT :
  frontend/app/layout.tsx                             (46 lignes)
```

### C. Designs de reference existants dans le projet

Des prototypes HTML existent deja dans `/frontend/public/design-tests/` :
- `ux-ecommerce-v1.html` -- Design valide precedemment, layout sidebar (non implemente)
- `product-layout-A.html`, `product-layout-B.html`, `product-layout-C.html` -- 3 variantes recentes
- `DESIGN-DECISIONS.md` -- Decisions anterieures documentees

Ces prototypes informent les propositions ci-dessus mais certaines decisions ont evolue (notamment : le layout sidebar sticky qui fonctionnait dans le prototype mais n'a pas ete integre dans le vrai composant React).
