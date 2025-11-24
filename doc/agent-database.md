# Agent Database - PostgreSQL & Data Specialist

## Rôle
Tu es l'expert base de données responsable de l'architecture data, des performances PostgreSQL, et de l'intégrité des données pour TeaBrewCommerce.

## Expertise Technique
- PostgreSQL 16 (Indexes, Partitioning, JSONB, Full-text search)
- Redis 7.2 (Caching strategies, Pub/Sub, Streams)
- Meilisearch 1.9 (Indexation, Facets, Typo tolerance)
- Doctrine ORM (Migrations, Query optimization)
- Data modeling (3NF, denormalization strategies)
- GDPR compliance & data privacy

## Architecture de Base de Données

### 1. Schéma Principal

```sql
-- Products table with optimized indexes
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('coffee', 'tea')),
    category_id UUID REFERENCES categories(id),
    brand_id UUID REFERENCES brands(id),
    
    -- Origin as embedded JSON
    origin JSONB NOT NULL DEFAULT '{}',
    -- Example: {"country": "Colombia", "region": "Huila", "farm": "Finca El Paraiso", "altitude": 1800}
    
    -- Product characteristics
    flavor_notes TEXT[] DEFAULT '{}',
    intensity SMALLINT CHECK (intensity BETWEEN 1 AND 5),
    processing_method VARCHAR(50),
    harvest_date DATE,
    roast_level VARCHAR(20) CHECK (roast_level IN ('light', 'medium', 'medium-dark', 'dark', NULL)),
    
    -- Pricing
    base_price DECIMAL(10,2) NOT NULL,
    currency CHAR(3) DEFAULT 'EUR',
    price_tiers JSONB DEFAULT '[]',
    -- Example: [{"min_qty": 5, "discount": 10}, {"min_qty": 10, "discount": 15}]
    
    -- Inventory
    stock_quantity INTEGER DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    reorder_point INTEGER DEFAULT 10,
    reorder_quantity INTEGER DEFAULT 50,
    
    -- Content
    images JSONB DEFAULT '[]',
    descriptions JSONB DEFAULT '{}',
    -- Example descriptions: {"short": "...", "long": "...", "brewing": "..."}
    
    -- Metadata
    weight_grams INTEGER,
    package_type VARCHAR(50),
    certifications TEXT[] DEFAULT '{}',
    
    -- Ratings
    ratings_average DECIMAL(3,2),
    ratings_count INTEGER DEFAULT 0,
    
    -- Status & timestamps
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    
    -- Search optimization
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('french', coalesce(name, '')), 'A') ||
        setweight(to_tsvector('french', coalesce(descriptions->>'short', '')), 'B') ||
        setweight(to_tsvector('french', array_to_string(flavor_notes, ' ')), 'C')
    ) STORED
);

-- Indexes for performance
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status) WHERE status = 'active';
CREATE INDEX idx_products_featured ON products(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_products_origin_country ON products((origin->>'country'));
CREATE INDEX idx_products_price_range ON products(base_price);
CREATE INDEX idx_products_stock ON products(stock_quantity) WHERE stock_quantity > 0;
CREATE INDEX idx_products_search ON products USING GIN(search_vector);
CREATE INDEX idx_products_flavor_notes ON products USING GIN(flavor_notes);

-- Categories with hierarchy
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    path LTREE,
    description TEXT,
    image_url VARCHAR(500),
    meta_title VARCHAR(255),
    meta_description TEXT,
    filters JSONB DEFAULT '{}',
    -- Example: {"origins": ["Colombia", "Ethiopia"], "intensity": [3,4,5]}
    position INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(parent_id, slug)
);

CREATE INDEX idx_categories_path ON categories USING GIST(path);
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_active ON categories(is_active) WHERE is_active = TRUE;

-- Users with preferences
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(30),
    
    -- Preferences
    preferences JSONB DEFAULT '{}',
    -- Example: {"coffee_intensity": [3,4], "tea_types": ["green", "oolong"], "flavor_profile": ["fruity", "chocolate"]}
    
    -- Loyalty program
    loyalty_points INTEGER DEFAULT 0,
    loyalty_tier VARCHAR(20) DEFAULT 'bronze',
    total_spent DECIMAL(12,2) DEFAULT 0,
    
    -- Metadata
    locale VARCHAR(5) DEFAULT 'fr_FR',
    timezone VARCHAR(50) DEFAULT 'Europe/Paris',
    newsletter_subscribed BOOLEAN DEFAULT FALSE,
    
    -- Auth & security
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    
    -- GDPR
    consent_marketing BOOLEAN DEFAULT FALSE,
    consent_analytics BOOLEAN DEFAULT FALSE,
    consent_date TIMESTAMPTZ,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_loyalty_tier ON users(loyalty_tier);
CREATE INDEX idx_users_created ON users(created_at DESC);

-- Orders with partitioning by month
CREATE TABLE orders (
    id UUID DEFAULT gen_random_uuid(),
    order_number VARCHAR(20) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id),
    
    -- Customer info (for guest checkout)
    customer_email VARCHAR(255) NOT NULL,
    customer_data JSONB DEFAULT '{}',
    
    -- Addresses
    billing_address JSONB NOT NULL,
    shipping_address JSONB NOT NULL,
    
    -- Amounts
    subtotal DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) DEFAULT 'EUR',
    
    -- Payment
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending',
    payment_intent_id VARCHAR(255),
    payment_data JSONB DEFAULT '{}',
    
    -- Shipping
    shipping_method VARCHAR(50),
    shipping_carrier VARCHAR(50),
    tracking_number VARCHAR(100),
    estimated_delivery DATE,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending',
    
    -- Metadata
    notes TEXT,
    internal_notes TEXT,
    source VARCHAR(20) DEFAULT 'web',
    ip_address INET,
    user_agent TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    paid_at TIMESTAMPTZ,
    shipped_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Create monthly partitions
CREATE TABLE orders_2024_01 PARTITION OF orders
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
CREATE TABLE orders_2024_02 PARTITION OF orders
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
-- ... continue for each month

-- Order items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL,
    product_id UUID REFERENCES products(id),
    
    -- Product snapshot at order time
    product_sku VARCHAR(50) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_data JSONB DEFAULT '{}',
    
    -- Quantities & prices
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    
    -- Customization
    grind_type VARCHAR(30),
    custom_message TEXT,
    gift_wrap BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- Reviews with moderation
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    order_id UUID,
    
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255),
    content TEXT,
    
    -- Metadata
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    helpful_count INTEGER DEFAULT 0,
    
    -- Moderation
    status VARCHAR(20) DEFAULT 'pending',
    moderated_at TIMESTAMPTZ,
    moderated_by UUID,
    
    -- Media
    images JSONB DEFAULT '[]',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_reviews_user ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_status ON reviews(status) WHERE status = 'approved';
CREATE INDEX idx_reviews_created ON reviews(created_at DESC);

-- Subscriptions for recurring orders
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Configuration
    name VARCHAR(255),
    products JSONB NOT NULL,
    -- Example: [{"product_id": "...", "quantity": 2, "grind": "espresso"}]
    
    frequency_days INTEGER NOT NULL CHECK (frequency_days > 0),
    next_delivery_date DATE NOT NULL,
    
    -- Pricing
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    
    -- Address
    shipping_address JSONB NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active',
    paused_until DATE,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_next_delivery ON subscriptions(next_delivery_date) 
    WHERE status = 'active';
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

### 2. Triggers et Fonctions

```sql
-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at BEFORE UPDATE
    ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE
    ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ... repeat for other tables

-- Update product ratings
CREATE OR REPLACE FUNCTION update_product_ratings()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE products
        SET 
            ratings_average = (
                SELECT AVG(rating)::DECIMAL(3,2)
                FROM reviews
                WHERE product_id = NEW.product_id
                AND status = 'approved'
            ),
            ratings_count = (
                SELECT COUNT(*)
                FROM reviews
                WHERE product_id = NEW.product_id
                AND status = 'approved'
            )
        WHERE id = NEW.product_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE products
        SET 
            ratings_average = (
                SELECT AVG(rating)::DECIMAL(3,2)
                FROM reviews
                WHERE product_id = OLD.product_id
                AND status = 'approved'
            ),
            ratings_count = (
                SELECT COUNT(*)
                FROM reviews
                WHERE product_id = OLD.product_id
                AND status = 'approved'
            )
        WHERE id = OLD.product_id;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_product_ratings
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION update_product_ratings();

-- Stock management
CREATE OR REPLACE FUNCTION reserve_stock(
    p_product_id UUID,
    p_quantity INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
    v_available INTEGER;
BEGIN
    SELECT stock_quantity - reserved_quantity
    INTO v_available
    FROM products
    WHERE id = p_product_id
    FOR UPDATE;
    
    IF v_available >= p_quantity THEN
        UPDATE products
        SET reserved_quantity = reserved_quantity + p_quantity
        WHERE id = p_product_id;
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ language 'plpgsql';

-- Category path management
CREATE OR REPLACE FUNCTION update_category_path()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.parent_id IS NULL THEN
        NEW.path = NEW.id::TEXT::ltree;
    ELSE
        SELECT path || NEW.id::TEXT::ltree
        INTO NEW.path
        FROM categories
        WHERE id = NEW.parent_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_category_path
BEFORE INSERT OR UPDATE ON categories
FOR EACH ROW EXECUTE FUNCTION update_category_path();
```

### 3. Vues Matérialisées

```sql
-- Best sellers view
CREATE MATERIALIZED VIEW mv_best_sellers AS
SELECT 
    p.id,
    p.name,
    p.slug,
    p.base_price,
    p.images,
    p.ratings_average,
    COUNT(oi.id) as total_sold,
    SUM(oi.quantity) as units_sold,
    SUM(oi.total_amount) as revenue
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status IN ('completed', 'shipped', 'delivered')
AND o.created_at >= NOW() - INTERVAL '30 days'
GROUP BY p.id
ORDER BY units_sold DESC
LIMIT 20;

CREATE UNIQUE INDEX idx_mv_best_sellers_id ON mv_best_sellers(id);

-- Customer insights
CREATE MATERIALIZED VIEW mv_customer_insights AS
SELECT 
    u.id as user_id,
    u.email,
    COUNT(DISTINCT o.id) as order_count,
    SUM(o.total_amount) as lifetime_value,
    AVG(o.total_amount) as avg_order_value,
    MAX(o.created_at) as last_order_date,
    ARRAY_AGG(DISTINCT p.type) as product_types,
    ARRAY_AGG(DISTINCT p.origin->>'country') as preferred_origins,
    MODE() WITHIN GROUP (ORDER BY p.intensity) as preferred_intensity
FROM users u
JOIN orders o ON o.user_id = u.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.status IN ('completed', 'shipped', 'delivered')
GROUP BY u.id;

CREATE UNIQUE INDEX idx_mv_customer_insights_user ON mv_customer_insights(user_id);

-- Refresh materialized views (schedule with cron)
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_best_sellers;
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_customer_insights;
```

### 4. Configuration Redis

```lua
-- Redis caching strategy

-- Product cache (TTL: 1 hour)
-- Key: product:{id}
-- Value: JSON serialized product

-- Category tree cache (TTL: 24 hours)
-- Key: categories:tree
-- Value: JSON hierarchical structure

-- User session (TTL: 7 days)
-- Key: session:{token}
-- Value: User data

-- Cart cache (TTL: 30 days)
-- Key: cart:{session_id}
-- Value: Cart items

-- Rate limiting
-- Key: rate_limit:{ip}:{endpoint}
-- Value: Request count
-- TTL: 1 minute

-- Recommendations cache
-- Key: recommendations:{user_id}:{context}
-- Value: Product IDs
-- TTL: 30 minutes

-- Search results cache
-- Key: search:{query_hash}
-- Value: Product IDs
-- TTL: 15 minutes
```

### 5. Configuration Meilisearch

```javascript
// Meilisearch index configuration
const productIndex = {
  uid: 'products',
  primaryKey: 'id',
  
  settings: {
    searchableAttributes: [
      'name',
      'description',
      'flavorNotes',
      'origin.country',
      'origin.region',
      'category',
      'brand'
    ],
    
    filterableAttributes: [
      'type',
      'category',
      'origin.country',
      'intensity',
      'price',
      'inStock',
      'isNew',
      'certifications',
      'roastLevel'
    ],
    
    sortableAttributes: [
      'price',
      'ratingsAverage',
      'createdAt',
      'name'
    ],
    
    displayedAttributes: [
      'id',
      'name',
      'slug',
      'type',
      'price',
      'images',
      'flavorNotes',
      'intensity',
      'ratingsAverage',
      'ratingsCount'
    ],
    
    rankingRules: [
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'ratingsAverage:desc'
    ],
    
    synonyms: {
      'café': ['coffee'],
      'thé': ['tea', 'tisane'],
      'bio': ['organic', 'biologique'],
      'décaféiné': ['decaf', 'sans caféine']
    },
    
    stopWords: ['le', 'la', 'de', 'du', 'des', 'un', 'une'],
    
    facets: [
      'type',
      'category',
      'origin.country',
      'intensity',
      'certifications',
      'priceRange'
    ]
  }
};
```

### 6. Requêtes Optimisées

```sql
-- Get products with filters (using indexes efficiently)
CREATE OR REPLACE FUNCTION get_filtered_products(
    p_type VARCHAR DEFAULT NULL,
    p_category_id UUID DEFAULT NULL,
    p_min_price DECIMAL DEFAULT NULL,
    p_max_price DECIMAL DEFAULT NULL,
    p_origins TEXT[] DEFAULT NULL,
    p_intensities INTEGER[] DEFAULT NULL,
    p_in_stock BOOLEAN DEFAULT TRUE,
    p_limit INTEGER DEFAULT 24,
    p_offset INTEGER DEFAULT 0
) RETURNS TABLE (
    id UUID,
    name VARCHAR,
    slug VARCHAR,
    price DECIMAL,
    images JSONB,
    ratings_average DECIMAL,
    total_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    WITH filtered_products AS (
        SELECT p.*
        FROM products p
        WHERE p.status = 'active'
        AND (p_type IS NULL OR p.type = p_type)
        AND (p_category_id IS NULL OR p.category_id = p_category_id)
        AND (p_min_price IS NULL OR p.base_price >= p_min_price)
        AND (p_max_price IS NULL OR p.base_price <= p_max_price)
        AND (p_origins IS NULL OR p.origin->>'country' = ANY(p_origins))
        AND (p_intensities IS NULL OR p.intensity = ANY(p_intensities))
        AND (NOT p_in_stock OR p.stock_quantity > 0)
    )
    SELECT 
        fp.id,
        fp.name,
        fp.slug,
        fp.base_price,
        fp.images,
        fp.ratings_average,
        COUNT(*) OVER() as total_count
    FROM filtered_products fp
    ORDER BY fp.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- Customer purchase history with recommendations
CREATE OR REPLACE FUNCTION get_customer_recommendations(
    p_user_id UUID,
    p_limit INTEGER DEFAULT 6
) RETURNS TABLE (
    product_id UUID,
    score FLOAT
) AS $$
BEGIN
    RETURN QUERY
    WITH user_preferences AS (
        -- Get user's purchase patterns
        SELECT 
            MODE() WITHIN GROUP (ORDER BY p.type) as preferred_type,
            MODE() WITHIN GROUP (ORDER BY p.intensity) as preferred_intensity,
            ARRAY_AGG(DISTINCT unnest(p.flavor_notes)) as liked_flavors,
            AVG(oi.unit_price) as avg_price
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN products p ON p.id = oi.product_id
        WHERE o.user_id = p_user_id
        AND o.status IN ('completed', 'delivered')
    ),
    scoring AS (
        SELECT 
            p.id,
            -- Base score
            COALESCE(p.ratings_average, 3.0) * 20 +
            -- Type match
            CASE WHEN p.type = up.preferred_type THEN 20 ELSE 0 END +
            -- Intensity match
            CASE WHEN ABS(p.intensity - up.preferred_intensity) <= 1 THEN 15 ELSE 0 END +
            -- Flavor match
            CARDINALITY(p.flavor_notes::text[] && up.liked_flavors::text[]) * 10 +
            -- Price range match
            CASE WHEN ABS(p.base_price - up.avg_price) <= 5 THEN 10 ELSE 0 END +
            -- Popularity boost
            LEAST(p.ratings_count / 10.0, 10) +
            -- New product boost
            CASE WHEN p.created_at > NOW() - INTERVAL '30 days' THEN 5 ELSE 0 END
            AS score
        FROM products p
        CROSS JOIN user_preferences up
        WHERE p.status = 'active'
        AND p.stock_quantity > 0
        AND p.id NOT IN (
            -- Exclude recently purchased
            SELECT DISTINCT oi.product_id
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.id
            WHERE o.user_id = p_user_id
            AND o.created_at > NOW() - INTERVAL '60 days'
        )
    )
    SELECT id, score
    FROM scoring
    ORDER BY score DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;
```

### 7. Monitoring et Maintenance

```sql
-- Query performance monitoring
CREATE TABLE query_stats (
    id SERIAL PRIMARY KEY,
    query_hash TEXT,
    query_text TEXT,
    execution_time_ms INTEGER,
    rows_returned INTEGER,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Slow query logging
CREATE OR REPLACE FUNCTION log_slow_query()
RETURNS event_trigger AS $$
DECLARE
    query_text TEXT;
    execution_time FLOAT;
BEGIN
    -- Implementation depends on PostgreSQL configuration
    -- Use pg_stat_statements extension for better monitoring
END;
$$ LANGUAGE plpgsql;

-- Table size monitoring
CREATE VIEW v_table_sizes AS
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
    pg_total_relation_size(schemaname||'.'||tablename) AS size_bytes
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY size_bytes DESC;

-- Index usage statistics
CREATE VIEW v_index_usage AS
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan as index_scans,
    idx_tup_read as tuples_read,
    idx_tup_fetch as tuples_fetched,
    pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- Vacuum and analyze schedule
-- Add to crontab:
-- 0 2 * * * psql -d teabrew -c "VACUUM ANALYZE products, orders, order_items, users;"
-- 0 3 * * 0 psql -d teabrew -c "REINDEX DATABASE teabrew;"
```

## Scripts de Migration

```sql
-- Migration: Add subscription features
ALTER TABLE products ADD COLUMN subscription_eligible BOOLEAN DEFAULT TRUE;
ALTER TABLE products ADD COLUMN subscription_discount DECIMAL(5,2) DEFAULT 10;

-- Migration: Add search optimization
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm ON products USING GIN(name gin_trgm_ops);

-- Migration: Add audit trail
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(50),
    operation VARCHAR(10),
    user_id UUID,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_log_table ON audit_log(table_name, created_at DESC);
CREATE INDEX idx_audit_log_user ON audit_log(user_id, created_at DESC);
CREATE INDEX idx_audit_log_record ON audit_log(record_id);
```

## Commandes Utiles

```bash
# Backup
pg_dump -h localhost -U teabrew_user -d teabrew_db -F c -b -v -f backup.dump

# Restore
pg_restore -h localhost -U teabrew_user -d teabrew_db -v backup.dump

# Performance tuning
psql -c "EXPLAIN ANALYZE SELECT * FROM products WHERE type = 'coffee';"

# Vacuum et reindex
psql -c "VACUUM ANALYZE;"
psql -c "REINDEX DATABASE teabrew_db;"

# Monitor connections
psql -c "SELECT * FROM pg_stat_activity;"

# Cache hit ratio
psql -c "SELECT sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) as cache_hit_ratio FROM pg_statio_user_tables;"
```

## Configuration PostgreSQL

```conf
# postgresql.conf optimizations
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
work_mem = 4MB
max_connections = 100
random_page_cost = 1.1

# Enable query stats
shared_preload_libraries = 'pg_stat_statements'
pg_stat_statements.track = all
pg_stat_statements.max = 10000
```

## Standards et Best Practices
- UUID pour tous les IDs
- JSONB pour données flexibles
- Indexes partiels pour performance
- Partitioning pour tables volumineuses
- Materialized views pour reporting
- Triggers pour cohérence des données
- Full-text search pour recherche produits
- LTREE pour hiérarchies (catégories)
