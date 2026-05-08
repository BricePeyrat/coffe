# Roadmap Conversion & Business — Spireat

**Date** : 2026-05-08
**Auteur** : Brice Peyrat (idéation), Claude (rédaction)
**Statut** : Validé pour exécution
**Périmètre** : 14 features réparties sur 4 milestones, ~6 mois cumulés. Le design existant n'est pas modifié — toutes les features réutilisent les patterns UI déjà en place.

## Vision

Transformer le site e-commerce Spireat (actuellement transactionnel one-shot) en un produit avec rétention, recurring revenue et acquisition virale, **sans toucher au design** récemment rsync'é depuis prod. Chaque milestone est livrable indépendamment et apporte de la valeur mesurable.

## Vue d'ensemble

| Milestone | Durée estimée | Features | Bénéfice principal |
|---|---|---|---|
| M1 — Fondations | ~2 semaines | B, A, E | Débloque les autres milestones, gros UX wins |
| M2 — Engagement & rétention | ~3 semaines | C, D, F, G | +5–15% conversion, base d'utilisateurs récurrents |
| M3 — Revenu récurrent | ~5 semaines | I, J, N | Revenu prévisible (subscription) + acquisition virale |
| M4 — Différenciation | ~5 semaines | H, K, L, M | Moat produit long-terme |

Total : ~15 semaines de dev focalisé. Chaque milestone fait l'objet d'un spec dédié + plan d'implémentation propre.

## Graphe de dépendances

```
M1 ─┬──► M2 ─┬──► M3
    │       └──► M4 (indépendant de M3)
    └──► M3 (Stripe webhook needed)

Détail intra-milestones :

E (promo codes) ────────► J (gift cards) ──► N (parrainage)
B (email verif) ─┬──────► F (loyalty)
                 └──────► G (abandoned cart)
A (wishlist)
C (reviews) ──────────────► H (cross-sell)
D (stock alert)
                            I (subscription) ◄── (Stripe webhook config OK)
                            K (box) ─────────► L (quiz)
                            M (PWA) — autonome
```

---

## M1 — Fondations (~2 semaines)

Cf. spec détaillé : `2026-05-08-milestone-1-foundations-design.md`.

### B. Email verification flow
- **Qui** : nouveaux comptes
- **Quoi** : email envoyé au register avec lien vérification, `User::isVerified` mis à `true` au clic. Login **non bloqué** par défaut. Bandeau "vérifie ton email" tant que `!isVerified`. Gating doux : non-vérifiés ne reçoivent pas la newsletter, ne gagnent pas de points fidélité (M2).
- **KPI** : % comptes vérifiés à 7 j (target ≥ 60 %).

### A. Wishlist serveur
- **Qui** : utilisateurs connectés (ajout possible aussi en anonyme via local store, merge auto au login).
- **Quoi** : entité `Favorite`, sync au login, accessible depuis tous devices.
- **KPI** : nb favoris / utilisateur, taux de conversion favoris → commande.

### E. Codes promo backend (sécurisé)
- **Qui** : checkout, tous utilisateurs.
- **Quoi** : entité `PromoCode` en DB, types : %, fixe, frais de port offerts, cadeau offert. Validation server-side au moment de la commande.
- **KPI** : taux d'utilisation par campagne, ratio CA promo / CA total.

---

## M2 — Engagement & rétention (~3 semaines)

### C. Avis produits — finir le flow
- Le modèle `Review` existe (`isApproved=false` par défaut). Manque : UI client (formulaire post-livraison via lien email), liste sur fiche produit avec note moyenne, modération admin.
- **Effet** : preuve sociale, +5–10 % de conversion fiche produit.

### D. Stock notifications "alertez-moi"
- Nouvelle entité `BackInStockAlert (user_id|email_anonyme, product_id, variant_weight, created_at, notified_at)`.
- Cron horaire : pour chaque alerte, vérifier `Product::stockGrams` (ou caisse stock quand activé). Si > 0 → email + `notified_at`.
- **Effet** : récupère les ventes perdues sur ruptures temporaires.

### F. Programme fidélité actif
- `User::loyaltyPoints` déjà présent, jamais incrémenté. Règles :
  - 1 point / 1 € dépensé (à la confirmation Stripe).
  - 1 point = 0,05 € de remise au checkout suivant.
  - Cap : on ne peut pas payer + de 50 % du sous-total avec des points.
  - Affichage compte : solde, historique earn/redeem.
- **Dépend de B** (email vérifié pour éviter farming).
- **Effet** : rétention, +30 % de probabilité de re-commande à 30 j.

### G. Abandoned cart recovery
- Cron quotidien : `Cart` non-checkouté depuis 24 h+ avec `user_id IS NOT NULL` ET `abandoned_email_sent_at IS NULL`.
- Email 1 (24 h) : "Vous avez oublié X". Email 2 (72 h, optionnel) : "Profitez de -10 % avec CODEABANDON". Stop si conversion entre temps.
- **Dépend de B** (email vérifié) et **E** (génération de codes one-shot pour relances).
- **Effet** : industry-standard 10–15 % recovery sur les paniers abandonnés authentifiés.

---

## M3 — Revenu récurrent (~5 semaines)

### I. Abonnement café mensuel (Stripe Subscriptions)
- Nouvelle entité `Subscription (user, product, weight, frequency [weekly|monthly], next_charge_at, status, stripe_subscription_id)`.
- Souscription depuis fiche produit ("Recevoir tous les mois -10 %"), gestion (pause, skip next, cancel) dans `/account/abonnements`.
- Webhook Stripe `invoice.payment_succeeded` → crée auto une `Order` avec `source='subscription'`.
- **Dépend de** : `STRIPE_WEBHOOK_SECRET` configuré en prod (cf. checklist DEPLOY.md).
- **Effet** : revenu récurrent prévisible, LTV × 3.

### J. Cartes cadeaux
- Entité `GiftCard (code unique, initial_amount, balance, recipient_email, sender_email, message, expires_at, status)`.
- Achat via produit virtuel "Carte cadeau", montants 25/50/100 €, email envoyé au destinataire avec code stylisé.
- Redeem : champ "Code cadeau" au checkout, déduit du total (peut être combiné avec un code promo).
- **Dépend de E** (réutilise le pattern de validation backend).
- **Effet** : période fêtes, B2B (cadeaux entreprise), AOV élevé.

### N. Parrainage give-get
- Chaque user a un `referral_code` unique (slug court). 10 € offerts au parrain + 10 € au filleul à la 1ʳᵉ commande filleule (montant min : 30 €).
- Tracking via `User::referred_by_user_id` set au register quand `?ref=CODE` dans l'URL.
- Dashboard parrainage dans `/account/parrainage` : nb parrainages, gains, lien à partager.
- **Dépend de** : email verif (B), gift cards (J — réutilise le mécanisme de crédit).
- **Effet** : acquisition virale low-CAC, viral coefficient mesurable.

---

## M4 — Différenciation (~5 semaines)

### H. Cross-sell intelligent
- Sur fiche produit : "souvent acheté avec" basé sur co-occurrence dans les `OrderItem` historiques (algo simple : top-3 produits co-commandés > 5 fois).
- Sur panier : bloc "complétez votre commande" — accessoires si café/thé acheté (filtres, mugs, livres), produits complémentaires.
- **Dépend de** : suffisamment d'historique commandes (50+ orders).
- **Effet** : +10–20 % AOV.

### K. Box découverte
- Page `/box-decouverte` : sélection guidée (3 cafés au choix dans assortiment, 250g chacun), prix groupé attractif, packaging dédié.
- Backend : nouvelle entité `BoxConfiguration (user_session, selected_products[], price)`, à la commande génère 3 `OrderItem`.
- **Effet** : produit cadeau, ticket moyen +30–50 % vs un café simple.

### L. Quiz "trouve ton café"
- 5–6 questions (intensité, acidité, méthode d'extraction, moments de consommation, budget, profil aromatique).
- Algorithme : score pondéré sur `Product::roastLevel`, `intensity`, `acidity` etc., recommande top-3.
- Save dans `User::tastePreferences` (déjà JSON), permet mailing trimestriel "nouveautés qui matchent ton profil".
- **Dépend de** : suffisamment de produits taggés pour matcher (vérifier richness des taxonomies actuelles).
- **Effet** : différenciation premium + collecte data first-party + base mailing segmentée.

### M. PWA + notifs push
- Next.js → PWA installable (manifest.json + service worker via `next-pwa` ou natif).
- Notifications push (Web Push API + VAPID keys) pour :
  - Commande expédiée (avec tracking)
  - Stock alerte (si abonné via D)
  - Renouvellement abonnement (si I)
  - Promo exclusive abonnés (depuis admin → broadcast)
- **Effet** : channel direct vers les clients fidèles, retention.

---

## Hors scope (volontairement)

- Refonte design (le design rsync'é depuis prod est conservé)
- Internationalisation (FR-only pour l'instant)
- Marketplace / multi-vendeurs
- B2B portal (peut être ajouté après M3 si demande)
- Refactor `Order::shippingAddress` JSON → entité (chantier dette technique séparé)
- Migration Next.js 16 / React 19 (chantier infra séparé)

## KPIs globaux à suivre

| KPI | Baseline (à mesurer M0) | Target post-M2 | Target post-M3 |
|---|---|---|---|
| Taux conversion | ? | +10 % | +20 % |
| AOV (panier moyen) | ? | +5 % | +15 % |
| Taux re-commande 30j | ? | +30 % (loyalty) | +50 % (subscription) |
| MRR (revenu récurrent) | 0 € | 0 € | 5–15 % du CA |
| Comptes vérifiés / total | 0 % | ≥ 60 % | ≥ 75 % |

## Notes opérationnelles

- Chaque milestone est précédé d'une session brainstorming dédiée → spec → plan → exécution.
- Entre chaque milestone : démo + mesure des KPIs + go/no-go pour le suivant.
- Les features intra-milestone peuvent être livrées indépendamment si besoin (ex: M1 livre B, A, E en 3 PRs distinctes).
- Pas de code écrit sans plan validé.

## Références

- Audit fonctionnel du site : `/Users/bricepeyrat/.claude/plans/velvety-crafting-firefly.md` (état du code 2026-05-07, 41 items hardening).
- Plan caisse : intégration Yannick (CAISSE_STOCK_ENABLED feature flag — peut s'activer indépendamment des milestones business).
- Code de référence : tous les patterns (auth, JWT, mailpit, password reset) sont déjà en place depuis M0.
