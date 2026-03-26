# Guide d'Import Produits - La Brulerie

## Fichiers disponibles

- `template_import_cafe.csv` - Template pour l'import de cafes
- `template_import_the.csv` - Template pour l'import de thes

**Separateur** : Point-virgule (;)
**Encodage** : UTF-8

---

## Champs communs (Cafe et The)

| Champ | Type | Obligatoire | Description | Exemple |
|-------|------|-------------|-------------|---------|
| `sku` | string | OUI | Code unique du produit | CAF-ETH-001 |
| `name` | string | OUI | Nom du produit | Yirgacheffe Kochere |
| `type` | string | OUI | `coffee` ou `tea` | coffee |
| `shortDescription` | string | NON | Description courte (max 500 car.) | Cafe ethiopien aux notes florales |
| `description` | string | NON | Description principale | ... |
| `longDescription` | string | NON | Description longue detaillee | ... |
| `origin` | string | NON | Pays d'origine | Ethiopie |
| `region` | string | NON | Region specifique | Yirgacheffe, Kochere |
| `basePrice` | decimal | OUI | Prix de base en EUR | 12.90 |
| `stockGrams` | integer | OUI | Stock en grammes | 5000 |
| `stockUnit` | string | NON | Unite de stock | grams |
| `hasWeightVariants` | boolean | NON | Vente au poids | true |
| `isActive` | boolean | NON | Produit actif | true |
| `isFeatured` | boolean | NON | Mis en avant | false |
| `isBestseller` | boolean | NON | Bestseller | false |
| `freeShipping` | boolean | NON | Livraison gratuite | false |
| `badge` | string | NON | Badge special | Nouveau, Premium |
| `flavorNotes` | string | NON | Notes aromatiques (virgules) | jasmin,bergamote,citron |
| `variety` | string | NON | Variete botanique | Heirloom, Bourbon |
| `altitude` | string | NON | Altitude de culture | 1900-2100m |
| `harvestYear` | integer | NON | Annee de recolte | 2024 |
| `harvestSeason` | string | NON | Saison de recolte | Automne 2024 |
| `certifications` | string | NON | Certifications (virgules) | bio,fair_trade |
| `images` | string | NON | Chemin image | /images/products/x.jpg |

---

## Champs specifiques CAFE

| Champ | Type | Description | Valeurs possibles |
|-------|------|-------------|-------------------|
| `processingMethod` | string | Methode de traitement | Lave (Washed), Naturel (Natural), Honey, Anaerobie |
| `roastLevel` | string | Niveau de torrefaction | light, medium-light, medium, medium-dark, dark |
| `roastDate` | date | Date de torrefaction | 2025-01-10 (format YYYY-MM-DD) |
| `producerName` | string | Nom du producteur/ferme | Cooperative Kochere |
| `producerStory` | string | Histoire du producteur | ... |
| `isSingleOrigin` | boolean | Origine unique | true/false |
| `intensity` | integer | Intensite (1-10) | 4 |
| `roastProfile_acidity` | integer | Acidite (1-10) | 8 |
| `roastProfile_body` | integer | Corps (1-10) | 3 |
| `roastProfile_bitterness` | integer | Amertume (1-10) | 2 |
| `roastProfile_sweetness` | integer | Sucrosite (1-10) | 7 |
| `brewingMethods` | string | Methodes recommandees | espresso,v60,chemex,aeropress,moka,french_press |
| `recommendedGrind_*` | boolean | Moutures recommandees | true/false |

---

## Champs specifiques THE

| Champ | Type | Description | Valeurs possibles |
|-------|------|-------------|-------------------|
| `teaType` | string | Type de the | green, black, oolong, white, pu-erh, rooibos, herbal, matcha |
| `brewingTemperature` | integer | Temperature infusion (C) | 70 (vert), 85 (oolong), 95 (noir), 100 (pu-erh) |
| `brewingTime` | string | Temps d'infusion | 2-3 min |
| `reinfusionCount` | integer | Nombre de reinfusions | 4 |
| `brewingTips` | string | Conseils de preparation | ... |
| `idealMoment` | string | Moment ideal | morning, afternoon, evening, anytime, after-meal |
| `caffeineLevel` | string | Niveau de cafeine | none, low, medium, high |
| `astringency` | integer | Astringence (1-5) | 2 |
| `leafType` | string | Type de feuille | whole_leaf, broken, fannings, dust |
| `body` | integer | Corps (1-5) | 3 |
| `recommendedTeaware` | string | Ustensiles (virgules) | teapot,gaiwan,kyusu,infuser |
| `terroir` | string | Description du terroir | Sol volcanique... |

---

## Valeurs pour les listes deroulantes

### roastLevel (Cafe)
- `light` - Torrefaction claire
- `medium-light` - Torrefaction mi-claire
- `medium` - Torrefaction medium
- `medium-dark` - Torrefaction mi-foncee
- `dark` - Torrefaction foncee

### teaType (The)
- `green` - The vert
- `black` - The noir
- `oolong` - Oolong
- `white` - The blanc
- `pu-erh` - Pu-erh
- `rooibos` - Rooibos
- `herbal` - Infusion
- `matcha` - Matcha

### idealMoment (The)
- `morning` - Matin
- `afternoon` - Apres-midi
- `evening` - Soir
- `anytime` - Toute la journee
- `after-meal` - Apres repas

### caffeineLevel (The)
- `none` - Sans cafeine
- `low` - Faible
- `medium` - Moderee
- `high` - Elevee

### certifications
- `bio` - Agriculture biologique
- `fair_trade` - Commerce equitable
- `rainforest` - Rainforest Alliance
- `utz` - UTZ Certified

---

## Conseils d'utilisation

1. **Ouvrir dans Excel** : Fichier > Ouvrir > Selectionner le CSV > Choisir ";" comme separateur

2. **Enregistrer** : Toujours enregistrer en CSV UTF-8 avec separateur point-virgule

3. **Dates** : Format YYYY-MM-DD (ex: 2025-01-10)

4. **Booleens** : Utiliser `true` ou `false` (minuscules)

5. **Listes** : Separer les valeurs par des virgules sans espaces (ex: `bio,fair_trade`)

6. **Images** : Placer les images dans `/backend/public/uploads/products/` et indiquer le chemin relatif

---

## Exemple d'import

```bash
# Depuis le repertoire backend
php bin/console app:import-products ../import_templates/template_import_cafe.csv
```
