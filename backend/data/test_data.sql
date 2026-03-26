-- =====================================================
-- La Brûlerie - Jeu de données de test
-- Base de données PostgreSQL/MySQL compatible
-- =====================================================

-- Nettoyer les données existantes
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE review;
TRUNCATE TABLE order_item;
TRUNCATE TABLE `order`;
TRUNCATE TABLE cart_item;
TRUNCATE TABLE cart;
TRUNCATE TABLE product_image;
TRUNCATE TABLE product;
TRUNCATE TABLE category;
TRUNCATE TABLE address;
TRUNCATE TABLE user;
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- UTILISATEURS
-- =====================================================

-- Admin (mot de passe: admin123)
INSERT INTO user (id, email, roles, password, firstname, lastname, phone, is_verified, created_at, updated_at) VALUES
(1, 'admin@labrulerie.fr', '["ROLE_ADMIN"]', '$2y$13$hK0X8fCjkMW5SLJJfGF.UuYPQlhzN7q1bq7VGXhNQpJZpz4kz3Gla', 'Admin', 'La Brûlerie', '+33 1 23 45 67 89', 1, NOW(), NOW()),
(2, 'client@example.com', '["ROLE_USER"]', '$2y$13$hK0X8fCjkMW5SLJJfGF.UuYPQlhzN7q1bq7VGXhNQpJZpz4kz3Gla', 'Jean', 'Dupont', '+33 6 12 34 56 78', 1, NOW(), NOW()),
(3, 'marie@example.com', '["ROLE_USER"]', '$2y$13$hK0X8fCjkMW5SLJJfGF.UuYPQlhzN7q1bq7VGXhNQpJZpz4kz3Gla', 'Marie', 'Martin', '+33 6 98 76 54 32', 1, NOW(), NOW());

-- =====================================================
-- CATEGORIES
-- =====================================================

INSERT INTO category (id, name, slug, description, parent_id, position, is_active, meta_title, meta_description, custom_filters, created_at, updated_at) VALUES
-- Catégories principales
(1, 'Cafés', 'cafes', 'Découvrez notre sélection de cafés d''exception, torréfiés artisanalement', NULL, 1, 1, 'Cafés - La Brûlerie', 'Cafés de spécialité torréfiés artisanalement', '[]', NOW(), NOW()),
(2, 'Thés', 'thes', 'Notre collection de thés fins du monde entier', NULL, 2, 1, 'Thés - La Brûlerie', 'Thés fins et infusions de qualité', '[]', NOW(), NOW()),

-- Sous-catégories Cafés
(3, 'Café en grain', 'cafe-en-grain', 'Cafés en grains pour une fraîcheur optimale', 1, 1, 1, 'Café en grain', 'Café en grains fraîchement torréfié', '[]', NOW(), NOW()),
(4, 'Café moulu', 'cafe-moulu', 'Cafés moulus pour toutes les machines', 1, 2, 1, 'Café moulu', 'Café moulu fraîchement préparé', '[]', NOW(), NOW()),
(5, 'Capsules compatibles', 'capsules', 'Capsules compatibles Nespresso et autres', 1, 3, 1, 'Capsules café', 'Capsules compatibles de qualité', '[]', NOW(), NOW()),

-- Sous-catégories Thés
(6, 'Thé noir', 'the-noir', 'Thés noirs du monde entier', 2, 1, 1, 'Thé noir', 'Thés noirs de qualité', '[]', NOW(), NOW()),
(7, 'Thé vert', 'the-vert', 'Thés verts japonais et chinois', 2, 2, 1, 'Thé vert', 'Thés verts bio et de qualité', '[]', NOW(), NOW()),
(8, 'Infusions', 'infusions', 'Infusions et tisanes bio', 2, 3, 1, 'Infusions', 'Infusions et tisanes naturelles', '[]', NOW(), NOW());

-- =====================================================
-- PRODUITS - CAFÉS
-- =====================================================

INSERT INTO product (id, category_id, sku, name, slug, type, short_description, description, long_description, origin, processing_method, flavor_notes, intensity, base_price, original_price, discount, price_tiers, stock_quantity, images, ratings_average, ratings_count, is_active, is_featured, is_bestseller, free_shipping, badge, created_at, updated_at) VALUES

-- Cafés Single Origin
(1, 3, 'CAF-ETH-001', 'Éthiopie Yirgacheffe Bio', 'ethiopie-yirgacheffe-bio', 'coffee',
'Un café floral et fruité d''exception',
'Ce café d''exception provient de la région de Yirgacheffe en Éthiopie, berceau du café Arabica. Cultivé en altitude entre 1700 et 2200 mètres, il développe des arômes complexes et une acidité vive caractéristique.',
'Les petits producteurs de la coopérative de Yirgacheffe cultivent ce café selon des méthodes traditionnelles, à l''ombre d''arbres fruitiers. Le processus de lavage permet de révéler toute la finesse aromatique de ce grand cru éthiopien.',
'Éthiopie, Yirgacheffe', 'Lavé',
'["Jasmin", "Bergamote", "Agrumes", "Miel"]',
6, '12.90', '14.90', 13,
'[{"weight": "250g", "price": 12.90}, {"weight": "500g", "price": 24.51}, {"weight": "1kg", "price": 46.44}]',
150, '["https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800"]',
'4.80', 127, 1, 1, 1, 0, 'Bio', NOW(), NOW()),

(2, 3, 'CAF-COL-001', 'Colombie Supremo Huila', 'colombie-supremo-huila', 'coffee',
'Doux et équilibré, un classique revisité',
'Cultivé dans la région du Huila en Colombie, ce café Supremo offre un profil gustatif équilibré avec une douceur naturelle. Les grains de grande taille garantissent une qualité exceptionnelle.',
'Les caféiculteurs du Huila perpétuent un savoir-faire ancestral, récoltant à la main les cerises de café à parfaite maturité. Ce terroir d''altitude confère au café une acidité délicate et un corps soyeux.',
'Colombie, Huila', 'Lavé',
'["Caramel", "Noix", "Chocolat au lait", "Agrumes doux"]',
5, '11.50', NULL, NULL,
'[{"weight": "250g", "price": 11.50}, {"weight": "500g", "price": 21.85}, {"weight": "1kg", "price": 41.40}]',
200, '["https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=800"]',
'4.65', 89, 1, 1, 0, 0, NULL, NOW(), NOW()),

(3, 3, 'CAF-BRA-001', 'Brésil Santos Bourbon', 'bresil-santos-bourbon', 'coffee',
'Un café brésilien onctueux et chocolaté',
'Ce café du Brésil, issu de la variété Bourbon, est cultivé dans les hauts plateaux de Minas Gerais. Son profil doux et chocolaté en fait un café idéal pour tous les moments de la journée.',
'Le Bourbon brésilien est réputé pour sa douceur naturelle et son corps velouté. Séché au soleil selon la méthode naturelle, il développe des notes gourmandes et une faible acidité.',
'Brésil, Minas Gerais', 'Naturel',
'["Chocolat noir", "Noisette", "Caramel", "Biscuit"]',
4, '10.90', '12.90', 15,
'[{"weight": "250g", "price": 10.90}, {"weight": "500g", "price": 20.71}, {"weight": "1kg", "price": 39.24}]',
180, '["https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800"]',
'4.52', 156, 1, 0, 1, 0, 'Promo', NOW(), NOW()),

(4, 3, 'CAF-GUA-001', 'Guatemala Antigua', 'guatemala-antigua', 'coffee',
'Complexe et épicé, un grand cru centraméricain',
'Ce café de la région d''Antigua au Guatemala pousse à l''ombre des volcans. Son profil aromatique complexe mêle notes chocolatées et épices douces.',
'Cultivé à plus de 1500 mètres d''altitude sur les flancs volcaniques, ce café bénéficie d''un microclimat unique. Les sols riches en minéraux confèrent à ce grand cru sa complexité aromatique.',
'Guatemala, Antigua', 'Lavé',
'["Chocolat", "Épices", "Prune", "Fumé"]',
7, '13.50', NULL, NULL,
'[{"weight": "250g", "price": 13.50}, {"weight": "500g", "price": 25.65}, {"weight": "1kg", "price": 48.60}]',
100, '["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800"]',
'4.71', 78, 1, 1, 0, 1, NULL, NOW(), NOW()),

(5, 3, 'CAF-KEN-001', 'Kenya AA Nyeri', 'kenya-aa-nyeri', 'coffee',
'Vif et fruité, l''excellence africaine',
'Ce café kenyan AA de la région de Nyeri est réputé pour son acidité vive et ses notes de fruits rouges. Un café de caractère pour les amateurs de saveurs intenses.',
'Classé AA, ce café représente le meilleur de la production kenyane. Cultivé sur les hauts plateaux du Mont Kenya, il bénéficie de conditions idéales pour développer sa complexité aromatique.',
'Kenya, Nyeri', 'Lavé',
'["Cassis", "Groseille", "Agrumes", "Tomate séchée"]',
8, '15.90', '17.90', 11,
'[{"weight": "250g", "price": 15.90}, {"weight": "500g", "price": 30.21}, {"weight": "1kg", "price": 57.24}]',
75, '["https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?w=800"]',
'4.88', 64, 1, 1, 0, 1, 'Grand Cru', NOW(), NOW()),

(6, 3, 'CAF-COS-001', 'Costa Rica Tarrazú Bio', 'costa-rica-tarrazu-bio', 'coffee',
'Brillant et équilibré, un joyau d''Amérique centrale',
'Ce café biologique de la région de Tarrazú au Costa Rica offre un profil aromatique lumineux avec une acidité brillante et des notes de fruits jaunes.',
'La région de Tarrazú est considérée comme l''une des meilleures zones de production au monde. Ce café bio est cultivé en harmonie avec la forêt tropicale.',
'Costa Rica, Tarrazú', 'Miel',
'["Pêche", "Abricot", "Miel", "Amande"]',
5, '14.50', NULL, NULL,
'[{"weight": "250g", "price": 14.50}, {"weight": "500g", "price": 27.55}, {"weight": "1kg", "price": 52.20}]',
90, '["https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800"]',
'4.76', 92, 1, 0, 0, 1, 'Bio', NOW(), NOW()),

-- Mélanges / Blends
(7, 3, 'CAF-BLN-001', 'Mélange Maison La Brûlerie', 'melange-maison-la-brulerie', 'coffee',
'Notre signature, équilibré et gourmand',
'Notre mélange signature combine des cafés d''Amérique du Sud et d''Afrique pour un profil équilibré et gourmand. Idéal en espresso ou en filtre.',
'Créé par notre maître torréfacteur, ce blend harmonieux associe la douceur du Brésil, la complexité de l''Éthiopie et le corps d''un robusta indien de qualité.',
'Blend - Brésil, Éthiopie, Inde', 'Multi-process',
'["Chocolat", "Noisette", "Caramel", "Épices douces"]',
6, '9.90', NULL, NULL,
'[{"weight": "250g", "price": 9.90}, {"weight": "500g", "price": 18.81}, {"weight": "1kg", "price": 35.64}]',
250, '["https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800"]',
'4.45', 234, 1, 1, 1, 0, 'Best-seller', NOW(), NOW()),

(8, 3, 'CAF-BLN-002', 'Espresso Intense', 'espresso-intense', 'coffee',
'Un espresso puissant et crémeux',
'Ce blend espresso est conçu pour offrir un maximum de corps et une crema onctueuse. Parfait pour les amateurs de café fort et les préparations lactées.',
'Association de robustas indiens et d''arabicas sud-américains, torréfiés séparément puis assemblés pour un espresso de caractère.',
'Blend - Inde, Brésil, Guatemala', 'Multi-process',
'["Cacao", "Pain grillé", "Épices", "Réglisse"]',
9, '10.50', NULL, NULL,
'[{"weight": "250g", "price": 10.50}, {"weight": "500g", "price": 19.95}, {"weight": "1kg", "price": 37.80}]',
180, '["https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=800"]',
'4.58', 145, 1, 0, 1, 0, NULL, NOW(), NOW()),

(9, 4, 'CAF-MOL-001', 'Moka Sidamo Moulu', 'moka-sidamo-moulu', 'coffee',
'Le mythique café éthiopien, prêt à l''emploi',
'Ce café moulu provient de la région de Sidamo en Éthiopie. Mouture universelle adaptée à la plupart des méthodes de préparation.',
'Le Moka Sidamo est l''un des cafés les plus anciens et les plus appréciés. Ses notes fruitées et sa douceur en font un café très accessible.',
'Éthiopie, Sidamo', 'Naturel',
'["Fruits rouges", "Chocolat", "Épices", "Vin"]',
5, '11.90', NULL, NULL,
'[{"weight": "250g", "price": 11.90}, {"weight": "500g", "price": 22.61}, {"weight": "1kg", "price": 42.84}]',
120, '["https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800"]',
'4.62', 98, 1, 0, 0, 0, NULL, NOW(), NOW()),

(10, 4, 'CAF-MOL-002', 'Décaféiné Colombie Moulu', 'decafeine-colombie-moulu', 'coffee',
'Tout le plaisir du café sans caféine',
'Décaféiné par méthode à l''eau de source suisse (Swiss Water Process), ce café colombien conserve toutes ses qualités aromatiques.',
'Le procédé Swiss Water préserve les huiles essentielles et les arômes du café tout en éliminant 99,9% de la caféine de manière naturelle.',
'Colombie, Huila', 'Lavé - Décaféiné Swiss Water',
'["Chocolat au lait", "Caramel", "Noix", "Miel"]',
3, '12.90', NULL, NULL,
'[{"weight": "250g", "price": 12.90}, {"weight": "500g", "price": 24.51}, {"weight": "1kg", "price": 46.44}]',
80, '["https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800"]',
'4.38', 67, 1, 0, 0, 0, 'Décaféiné', NOW(), NOW()),

-- =====================================================
-- PRODUITS - THÉS
-- =====================================================

(11, 6, 'THE-DRJ-001', 'Darjeeling First Flush', 'darjeeling-first-flush', 'tea',
'Le champagne des thés, récolte de printemps',
'Ce thé noir de Darjeeling issu de la première récolte de printemps (First Flush) offre des notes florales et muscatées uniques.',
'Cultivé dans les contreforts de l''Himalaya, ce thé d''exception est récolté à la main au printemps. Ses feuilles délicates produisent une liqueur dorée et parfumée.',
'Inde, Darjeeling', 'Première récolte',
'["Muscat", "Fleurs blanches", "Abricot", "Agrumes"]',
4, '18.90', '21.90', 14,
'[{"weight": "100g", "price": 18.90}, {"weight": "200g", "price": 35.91}, {"weight": "500g", "price": 85.05}]',
40, '["https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800"]',
'4.92', 45, 1, 1, 0, 1, 'First Flush', NOW(), NOW()),

(12, 6, 'THE-CEY-001', 'Ceylan Orange Pekoe Bio', 'ceylan-orange-pekoe-bio', 'tea',
'Un thé noir classique aux notes maltées',
'Ce thé noir biologique du Sri Lanka offre un profil classique avec des notes maltées et une légère astringence. Parfait pour le petit-déjeuner.',
'Cultivé dans les hauts plateaux de Nuwara Eliya, ce thé bénéficie d''un climat idéal pour développer ses arômes caractéristiques.',
'Sri Lanka, Nuwara Eliya', 'Orthodox',
'["Malt", "Miel", "Boisé", "Agrumes"]',
5, '12.50', NULL, NULL,
'[{"weight": "100g", "price": 12.50}, {"weight": "200g", "price": 23.75}, {"weight": "500g", "price": 56.25}]',
90, '["https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800"]',
'4.55', 78, 1, 0, 1, 0, 'Bio', NOW(), NOW()),

(13, 6, 'THE-EAG-001', 'Earl Grey Impérial', 'earl-grey-imperial', 'tea',
'Le classique revisité à la bergamote de Calabre',
'Notre Earl Grey est préparé avec une base de thé noir de Chine et de l''huile essentielle de bergamote de Calabre pour un parfum authentique.',
'Ce grand classique britannique trouve ses origines au XIXe siècle. Notre recette utilise une huile essentielle de bergamote extra pour un parfum délicat et persistant.',
'Chine, Fujian', 'Parfumé',
'["Bergamote", "Agrumes", "Floral", "Épicé"]',
4, '11.90', NULL, NULL,
'[{"weight": "100g", "price": 11.90}, {"weight": "200g", "price": 22.61}, {"weight": "500g", "price": 53.55}]',
120, '["https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=800"]',
'4.68', 134, 1, 1, 1, 0, NULL, NOW(), NOW()),

(14, 7, 'THE-SEN-001', 'Sencha Fukamushi Bio', 'sencha-fukamushi-bio', 'tea',
'Thé vert japonais vapeur profonde',
'Ce Sencha japonais biologique est traité par vapeur prolongée (Fukamushi), ce qui lui confère une couleur vive et une saveur umami prononcée.',
'Le procédé Fukamushi rend ce thé plus doux et plus rond que les Sencha traditionnels. Sa liqueur vert intense est riche en catéchines.',
'Japon, Shizuoka', 'Fukamushi (vapeur profonde)',
'["Umami", "Algues", "Végétal", "Sucré"]',
3, '16.90', NULL, NULL,
'[{"weight": "100g", "price": 16.90}, {"weight": "200g", "price": 32.11}, {"weight": "500g", "price": 76.05}]',
60, '["https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=800"]',
'4.85', 56, 1, 1, 0, 1, 'Bio', NOW(), NOW()),

(15, 7, 'THE-MAT-001', 'Matcha Cérémonial Grade', 'matcha-ceremonial-grade', 'tea',
'Thé vert en poudre de qualité cérémonielle',
'Ce matcha de qualité cérémonielle provient de la région d''Uji au Japon. Moulu sur meule de pierre, il offre une saveur douce et complexe.',
'Cultivé à l''ombre pendant trois semaines avant la récolte, les feuilles de tencha sont déshydratées puis broyées finement. Ce matcha est adapté à la préparation traditionnelle au chasen.',
'Japon, Uji', 'Ombragé, moulu sur pierre',
'["Umami", "Crémeux", "Végétal", "Noisette"]',
2, '32.90', '38.90', 15,
'[{"weight": "30g", "price": 32.90}, {"weight": "50g", "price": 49.90}, {"weight": "100g", "price": 89.90}]',
35, '["https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=800"]',
'4.95', 42, 1, 1, 0, 1, 'Cérémonial', NOW(), NOW()),

(16, 7, 'THE-GYO-001', 'Gyokuro Premium', 'gyokuro-premium', 'tea',
'L''excellence du thé vert japonais ombragé',
'Ce Gyokuro premium est cultivé sous ombrière pendant 21 jours. Cette technique développe une concentration exceptionnelle en L-théanine.',
'Le Gyokuro est considéré comme le plus fin des thés verts japonais. Sa liqueur douce et son goût umami intense en font un thé de dégustation par excellence.',
'Japon, Yame', 'Ombragé 21 jours',
'["Umami intense", "Crémeux", "Beurre", "Algues marines"]',
2, '28.90', NULL, NULL,
'[{"weight": "50g", "price": 28.90}, {"weight": "100g", "price": 52.90}, {"weight": "200g", "price": 98.90}]',
25, '["https://images.unsplash.com/photo-1558160074-4d7d8bdf4256?w=800"]',
'4.91', 38, 1, 1, 0, 1, 'Premium', NOW(), NOW()),

(17, 8, 'INF-ROO-001', 'Rooibos Bio Afrique du Sud', 'rooibos-bio-afrique-sud', 'tea',
'Infusion naturellement sans théine',
'Ce rooibos biologique provient des montagnes de Cederberg en Afrique du Sud. Naturellement sans caféine, il peut être consommé à tout moment.',
'Le rooibos ou "thé rouge" est une plante endémique d''Afrique du Sud. Riche en antioxydants, cette infusion offre une saveur douce et légèrement sucrée.',
'Afrique du Sud, Cederberg', 'Fermenté',
'["Miel", "Vanille", "Boisé", "Noisette"]',
1, '9.90', NULL, NULL,
'[{"weight": "100g", "price": 9.90}, {"weight": "200g", "price": 18.81}, {"weight": "500g", "price": 44.55}]',
150, '["https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800"]',
'4.48', 167, 1, 0, 1, 0, 'Sans théine', NOW(), NOW()),

(18, 8, 'INF-CAM-001', 'Camomille Matricaire Bio', 'camomille-matricaire-bio', 'tea',
'Infusion apaisante pour le soir',
'Cette camomille biologique aux fleurs entières offre une infusion douce et apaisante, parfaite avant le coucher.',
'La camomille matricaire est reconnue pour ses propriétés relaxantes. Nos fleurs sont récoltées en Égypte et séchées délicatement.',
'Égypte', 'Séché',
'["Pomme verte", "Miel", "Floral", "Foin"]',
1, '8.90', NULL, NULL,
'[{"weight": "50g", "price": 8.90}, {"weight": "100g", "price": 15.90}, {"weight": "200g", "price": 28.90}]',
100, '["https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800"]',
'4.42', 89, 1, 0, 0, 0, 'Bio', NOW(), NOW()),

(19, 8, 'INF-MEN-001', 'Menthe Poivrée Maroc', 'menthe-poivree-maroc', 'tea',
'Fraîcheur intense de la menthe marocaine',
'Notre menthe poivrée provient du Maroc. Ses feuilles entières offrent une fraîcheur intense, idéale seule ou mélangée à un thé vert.',
'La menthe Nana marocaine est réputée pour son parfum puissant. Cette infusion rafraîchissante est parfaite après le repas.',
'Maroc', 'Séché',
'["Menthe fraîche", "Herbacé", "Frais", "Légèrement sucré"]',
2, '7.90', NULL, NULL,
'[{"weight": "50g", "price": 7.90}, {"weight": "100g", "price": 13.90}, {"weight": "200g", "price": 24.90}]',
130, '["https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800"]',
'4.55', 112, 1, 0, 0, 0, NULL, NOW(), NOW()),

(20, 8, 'INF-FRU-001', 'Infusion Fruits Rouges', 'infusion-fruits-rouges', 'tea',
'Mélange gourmand de fruits séchés',
'Cette infusion aux fruits rouges mêle hibiscus, baies d''églantier, framboises et fraises pour une boisson acidulée et désaltérante.',
'Composée uniquement de fruits séchés et de fleurs, cette infusion est naturellement sans sucre ajouté. Délicieuse chaude ou glacée.',
'Mélange', 'Séché',
'["Hibiscus", "Framboise", "Fraise", "Agrumes"]',
1, '8.50', NULL, NULL,
'[{"weight": "100g", "price": 8.50}, {"weight": "200g", "price": 15.30}, {"weight": "500g", "price": 36.00}]',
140, '["https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800"]',
'4.38', 95, 1, 0, 0, 0, NULL, NOW(), NOW());

-- =====================================================
-- ADRESSES DE TEST
-- =====================================================

INSERT INTO address (id, user_id, firstname, lastname, street, street2, postal_code, city, country, phone, is_default, type, created_at, updated_at) VALUES
(1, 2, 'Jean', 'Dupont', '15 Rue de la Paix', 'Apt 3B', '75002', 'Paris', 'France', '+33 6 12 34 56 78', 1, 'shipping', NOW(), NOW()),
(2, 2, 'Jean', 'Dupont', '15 Rue de la Paix', 'Apt 3B', '75002', 'Paris', 'France', '+33 6 12 34 56 78', 1, 'billing', NOW(), NOW()),
(3, 3, 'Marie', 'Martin', '28 Avenue des Champs-Élysées', NULL, '75008', 'Paris', 'France', '+33 6 98 76 54 32', 1, 'shipping', NOW(), NOW());

-- =====================================================
-- COMMANDES DE TEST
-- =====================================================

INSERT INTO `order` (id, user_id, reference, status, total, subtotal, shipping_cost, discount_amount, payment_method, payment_status, shipping_address, billing_address, notes, created_at, updated_at) VALUES
(1, 2, 'ORD-2024-001', 'delivered', '45.60', '39.70', '5.90', '0.00', 'card', 'paid',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
NULL, DATE_SUB(NOW(), INTERVAL 15 DAY), NOW()),

(2, 2, 'ORD-2024-002', 'shipped', '62.30', '62.30', '0.00', '0.00', 'card', 'paid',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
'Livraison express demandée', DATE_SUB(NOW(), INTERVAL 3 DAY), NOW()),

(3, 3, 'ORD-2024-003', 'processing', '89.70', '89.70', '0.00', '0.00', 'card', 'paid',
'{"firstname": "Marie", "lastname": "Martin", "street": "28 Avenue des Champs-Élysées", "postal_code": "75008", "city": "Paris", "country": "France"}',
'{"firstname": "Marie", "lastname": "Martin", "street": "28 Avenue des Champs-Élysées", "postal_code": "75008", "city": "Paris", "country": "France"}',
NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),

(4, 2, 'ORD-2024-004', 'pending', '25.80', '25.80', '0.00', '0.00', 'card', 'pending',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
'{"firstname": "Jean", "lastname": "Dupont", "street": "15 Rue de la Paix", "postal_code": "75002", "city": "Paris", "country": "France"}',
NULL, NOW(), NOW());

-- =====================================================
-- ARTICLES DE COMMANDES
-- =====================================================

INSERT INTO order_item (id, order_id, product_id, quantity, unit_price, total, product_name, product_sku) VALUES
-- Commande 1
(1, 1, 1, 1, '12.90', '12.90', 'Éthiopie Yirgacheffe Bio', 'CAF-ETH-001'),
(2, 1, 7, 2, '9.90', '19.80', 'Mélange Maison La Brûlerie', 'CAF-BLN-001'),
(3, 1, 17, 1, '9.90', '9.90', 'Rooibos Bio Afrique du Sud', 'INF-ROO-001'),

-- Commande 2
(4, 2, 5, 2, '15.90', '31.80', 'Kenya AA Nyeri', 'CAF-KEN-001'),
(5, 2, 15, 1, '32.90', '32.90', 'Matcha Cérémonial Grade', 'THE-MAT-001'),

-- Commande 3
(6, 3, 11, 2, '18.90', '37.80', 'Darjeeling First Flush', 'THE-DRJ-001'),
(7, 3, 16, 1, '28.90', '28.90', 'Gyokuro Premium', 'THE-GYO-001'),
(8, 3, 14, 1, '16.90', '16.90', 'Sencha Fukamushi Bio', 'THE-SEN-001'),

-- Commande 4
(9, 4, 3, 1, '10.90', '10.90', 'Brésil Santos Bourbon', 'CAF-BRA-001'),
(10, 4, 13, 1, '11.90', '11.90', 'Earl Grey Impérial', 'THE-EAG-001');

-- =====================================================
-- AVIS CLIENTS
-- =====================================================

INSERT INTO review (id, product_id, user_id, rating, title, comment, is_verified, is_approved, created_at, updated_at) VALUES
(1, 1, 2, 5, 'Excellent café!', 'Les notes florales sont incroyables, vraiment un café d''exception. Je recommande vivement!', 1, 1, DATE_SUB(NOW(), INTERVAL 10 DAY), NOW()),
(2, 7, 2, 4, 'Très bon blend', 'Un mélange équilibré parfait pour le quotidien. Légèrement moins complexe que les single origins mais excellent rapport qualité/prix.', 1, 1, DATE_SUB(NOW(), INTERVAL 8 DAY), NOW()),
(3, 5, 3, 5, 'Magnifique Kenya', 'Ce Kenya est absolument délicieux. L''acidité est vive mais pas agressive, les notes de fruits rouges sont bien présentes.', 1, 1, DATE_SUB(NOW(), INTERVAL 5 DAY), NOW()),
(4, 15, 3, 5, 'Matcha exceptionnel', 'Qualité cérémonielle réelle, pas d''amertume, onctueux et umami. Parfait pour la cérémonie traditionnelle.', 1, 1, DATE_SUB(NOW(), INTERVAL 3 DAY), NOW()),
(5, 11, 2, 5, 'Premier flush parfait', 'Premier Darjeeling que je goûte et je suis conquis. Notes muscatées subtiles et une belle fraîcheur.', 1, 1, DATE_SUB(NOW(), INTERVAL 2 DAY), NOW());

-- Mise à jour des séquences d'auto-increment
ALTER TABLE user AUTO_INCREMENT = 100;
ALTER TABLE category AUTO_INCREMENT = 100;
ALTER TABLE product AUTO_INCREMENT = 100;
ALTER TABLE address AUTO_INCREMENT = 100;
ALTER TABLE `order` AUTO_INCREMENT = 100;
ALTER TABLE order_item AUTO_INCREMENT = 100;
ALTER TABLE review AUTO_INCREMENT = 100;

-- =====================================================
-- FIN DU SCRIPT
-- =====================================================
