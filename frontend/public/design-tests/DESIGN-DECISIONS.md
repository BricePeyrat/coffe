# Decisions de Design - Page Produit Cafe

## Date: 28 Decembre 2024

---

## DESIGN VALIDE : UX E-commerce V1 "Conversion First"

**Fichier:** `ux-ecommerce-v1.html`
**URL:** http://localhost:3111/design-tests/ux-ecommerce-v1.html

### Architecture du Layout

- **Layout 2 colonnes** : Contenu principal (gauche) + Sidebar sticky (droite)
- **Sidebar sticky** : CTA toujours visible pendant le scroll
- **Largeur sidebar** : 420px
- **Max-width container** : 1400px

### Palette de Couleurs Validee

```css
--espresso: #2d1810;  /* Textes principaux, accents forts */
--caramel: #c9a86c;   /* CTA, accents dorés */
--crema: #f5f0eb;     /* Background principal */
--moka: #6b5344;      /* Textes secondaires */
--latte: #ebe3d9;     /* Backgrounds secondaires, bordures */
```

---

## RECOMMANDATIONS EXPERT CAFE (Integrees)

### 1. Date de Torrefaction - PRIORITE #1
- Position : En haut du sidebar, tres visible
- Affichage : "Torrefie le [DATE]"
- Sous-texte : "Optimal: [DATE DEBUT] -> [DATE FIN]"
- Style : Gradient espresso/moka, texte blanc

### 2. Profil Degustatif
- **IMPORTANT** : Utiliser "Sucrosite" PAS "Amertume"
- 4 criteres : Acidite, Corps, Sucrosite, Finale
- Affichage : Barres de progression avec valeurs (ex: "Vive 4/5")

### 3. Notes Aromatiques - Hierarchisees
- **Dominantes** : Tags fonces (background espresso)
- **Secondaires** : Tags clairs (background latte)
- **Finale** : Tags clairs separes
- Exemple : Dominantes (Jasmin, Bergamote) > Secondaires (Myrtille, Miel) > Finale (Cacao)

### 4. Tracabilite Complete
Informations a afficher :
- Cooperative
- Nombre de producteurs
- Periode de recolte
- Methode de sechage
- Process (Lave, Nature, Honey)
- Type de torrefaction

### 5. Timeline de Degustation
- **J+3-7** : Aromes explosifs
- **J+7-21** : Equilibre optimal (mettre en evidence avec couleur caramel)
- **J+21-45** : Rondeur accrue

### 6. Conseils de Preparation
- Par methode : V60, Espresso, Piston
- Format : "[Methode] : [Dose]/[Volume] - [Temperature]"

---

## CORRECTIONS VALIDEES

### 1. Barre de Certifications (au lieu des badges)
**Avant** : Petits badges textuels peu visibles
**Apres** : 4 cartes horizontales avec :
- Icone dans cercle colore (gradient par type)
- Label en petites majuscules
- Valeur principale en gras
- Sous-texte explicatif

**Structure :**
```
| Origine      | Score SCA    | Bio           | Commerce Equitable |
| [Drapeau]    | [SCA]        | [Feuille]     | [Mains]           |
| Ethiopie     | 86/100       | Certifie      | Label             |
| 1900-2200m   | Specialty    | Agriculture UE| Fair Trade        |
```

**Couleurs des icones :**
- Origine : Gradient vert foret (#1a472a -> #2d5a3d)
- SCA : Gradient espresso/moka
- Bio : Gradient vert (#059669 -> #10b981)
- Fair Trade : Gradient bleu (#0369a1 -> #0ea5e9)

### 2. Section Options d'Achat
**Avant** : "Mouture" avec Grains, V60, Espresso, Piston
**Apres** : "Methodes de preparation recommandees" avec V60, Chemex, Aeropress, Filtre

**Raison** : Pour un cafe "Filter Roast", les methodes douces sont plus appropriees

---

## STRUCTURE HTML VALIDEE

```
Page Produit
├── Colonne Gauche (main-content)
│   ├── Titre (h1)
│   ├── Barre Certifications (4 cartes)
│   ├── Galerie Image
│   ├── Section Description
│   ├── Section Profil Degustatif (4 barres)
│   ├── Section Notes Aromatiques (hierarchisees)
│   ├── Section Tracabilite
│   ├── Section Timeline Degustation
│   └── Section Conseils Preparation
│
└── Colonne Droite (sidebar sticky)
    └── Purchase Card
        ├── Date Torrefaction (PRIORITE)
        ├── Prix + Prix/kg
        ├── Options Format (250g, 500g, 1kg avec economies)
        ├── Methodes Preparation
        ├── CTA "Ajouter au panier"
        ├── CTA secondaire "Favoris"
        └── Trust Badges (Livraison, Paiement, Retours)
```

---

## AUTRES DESIGNS CREES (Pour Reference)

### Designs Originaux
1. `design-v1.html` - Classique 50/50
2. `design-v2.html` - Premium Immersif (base de depart)
3. `design-v3.html` - Moderne Compact

### Designs UX E-commerce (Expert Cafe integre)
1. `ux-ecommerce-v1.html` - **VALIDE** - Conversion First
2. `ux-ecommerce-v2.html` - Storytelling & Emotion
3. `ux-ecommerce-v3.html` - Technique pour Connaisseurs (dark mode)

### Designs Layout Master (Expert Cafe integre)
1. `layout-v1.html` - Sidebar 60/40
2. `layout-v2.html` - Bento Grid
3. `layout-v3.html` - Sections Progressives

---

## PROCHAINES ETAPES POTENTIELLES

1. [ ] Remplacer emojis par icones SVG pour les certifications
2. [ ] Ajouter galerie multi-images
3. [ ] Version responsive mobile
4. [ ] Integrer dans les vrais composants React
5. [ ] Connecter aux donnees API reelles

---

## FICHIERS IMPORTANTS

- `/frontend/public/design-tests/` - Tous les prototypes HTML
- `/frontend/public/design-tests/index.html` - Hub de comparaison
- `/frontend/app/product/[id]/page.tsx` - Page produit React actuelle
