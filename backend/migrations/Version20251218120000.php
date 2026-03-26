<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251218120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add coffee and tea specific fields to Product, create FeaturedOrigin table, and enhance Review';
    }

    public function up(Schema $schema): void
    {
        // =============================================
        // PRODUCT: Coffee-specific fields
        // =============================================
        $this->addSql('ALTER TABLE product ADD COLUMN roast_date DATE DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN roast_level VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN roast_profile JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN recommended_grind JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN brewing_methods JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN producer_name VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN producer_story TEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN altitude VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN variety VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN region VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN harvest_year INT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN harvest_season VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN certifications JSON DEFAULT \'[]\'');
        $this->addSql('ALTER TABLE product ADD COLUMN is_single_origin BOOLEAN DEFAULT NULL');

        // =============================================
        // PRODUCT: Tea-specific fields
        // =============================================
        $this->addSql('ALTER TABLE product ADD COLUMN tea_type VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN brewing_temperature INT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN brewing_time VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN reinfusion_count INT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN brewing_tips TEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN ideal_moment VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN caffeine_level VARCHAR(20) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN astringency INT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN leaf_type VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN body INT DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN recommended_teaware JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD COLUMN terroir TEXT DEFAULT NULL');

        // Add constraints
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_roast_level CHECK (roast_level IN (\'light\', \'medium-light\', \'medium\', \'medium-dark\', \'dark\') OR roast_level IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_tea_type CHECK (tea_type IN (\'green\', \'black\', \'oolong\', \'white\', \'pu-erh\', \'rooibos\', \'herbal\', \'matcha\') OR tea_type IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_ideal_moment CHECK (ideal_moment IN (\'morning\', \'afternoon\', \'evening\', \'anytime\', \'after-meal\') OR ideal_moment IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_caffeine_level CHECK (caffeine_level IN (\'none\', \'low\', \'medium\', \'high\') OR caffeine_level IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_leaf_type CHECK (leaf_type IN (\'whole_leaf\', \'broken\', \'fannings\', \'dust\') OR leaf_type IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_brewing_temperature CHECK ((brewing_temperature >= 50 AND brewing_temperature <= 100) OR brewing_temperature IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_astringency CHECK ((astringency >= 1 AND astringency <= 5) OR astringency IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_body CHECK ((body >= 1 AND body <= 5) OR body IS NULL)');
        $this->addSql('ALTER TABLE product ADD CONSTRAINT chk_reinfusion_count CHECK ((reinfusion_count >= 1 AND reinfusion_count <= 10) OR reinfusion_count IS NULL)');

        // =============================================
        // FEATURED_ORIGIN: New table
        // =============================================
        $this->addSql('CREATE TABLE featured_origin (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            subtitle VARCHAR(255) DEFAULT NULL,
            description TEXT NOT NULL,
            image VARCHAR(255) DEFAULT NULL,
            type VARCHAR(50) NOT NULL DEFAULT \'coffee\',
            country VARCHAR(100) DEFAULT NULL,
            region VARCHAR(100) DEFAULT NULL,
            flavor_notes JSON DEFAULT NULL,
            score INT DEFAULT NULL,
            month INT NOT NULL,
            year INT NOT NULL,
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            product_id INT DEFAULT NULL,
            created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            CONSTRAINT fk_featured_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE SET NULL
        )');

        $this->addSql('CREATE INDEX idx_featured_origin_type ON featured_origin (type)');
        $this->addSql('CREATE INDEX idx_featured_origin_active ON featured_origin (is_active)');
        $this->addSql('CREATE INDEX idx_featured_origin_month_year ON featured_origin (month, year)');

        // =============================================
        // REVIEW: Enhanced fields
        // =============================================
        $this->addSql('ALTER TABLE review ADD COLUMN brewing_method VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE review ADD COLUMN helpful_count INT NOT NULL DEFAULT 0');
        $this->addSql('ALTER TABLE review ADD COLUMN images JSON DEFAULT \'[]\'');
        $this->addSql('ALTER TABLE review ADD COLUMN detailed_ratings JSON DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // Remove Review fields
        $this->addSql('ALTER TABLE review DROP COLUMN IF EXISTS brewing_method');
        $this->addSql('ALTER TABLE review DROP COLUMN IF EXISTS helpful_count');
        $this->addSql('ALTER TABLE review DROP COLUMN IF EXISTS images');
        $this->addSql('ALTER TABLE review DROP COLUMN IF EXISTS detailed_ratings');

        // Drop FeaturedOrigin table
        $this->addSql('DROP TABLE IF EXISTS featured_origin');

        // Remove Product constraints
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_roast_level');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_tea_type');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_ideal_moment');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_caffeine_level');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_leaf_type');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_brewing_temperature');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_astringency');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_body');
        $this->addSql('ALTER TABLE product DROP CONSTRAINT IF EXISTS chk_reinfusion_count');

        // Remove Product tea fields
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS tea_type');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS brewing_temperature');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS brewing_time');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS reinfusion_count');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS brewing_tips');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS ideal_moment');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS caffeine_level');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS astringency');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS leaf_type');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS body');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS recommended_teaware');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS terroir');

        // Remove Product coffee fields
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS roast_date');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS roast_level');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS roast_profile');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS recommended_grind');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS brewing_methods');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS producer_name');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS producer_story');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS altitude');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS variety');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS region');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS harvest_year');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS harvest_season');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS certifications');
        $this->addSql('ALTER TABLE product DROP COLUMN IF EXISTS is_single_origin');
    }
}
