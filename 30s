<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251209100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add initial data: categories and weight options';
    }

    public function up(Schema $schema): void
    {
        // Insert categories
        $this->addSql("INSERT INTO category (name, slug, description, is_active, created_at, updated_at) VALUES
            ('Café', 'cafe', 'Nos cafés de spécialité', true, NOW(), NOW()),
            ('Thé', 'the', 'Notre sélection de thés', true, NOW(), NOW()),
            ('Accessoires', 'accessoires', 'Accessoires pour café et thé', true, NOW(), NOW()),
            ('Équipement', 'equipement', 'Machines et équipements', true, NOW(), NOW())
        ON CONFLICT (slug) DO NOTHING");

        // Insert weight options (sort_order is the correct column name)
        $this->addSql("INSERT INTO weight_option (label, weight_in_grams, is_active, sort_order) VALUES
            ('250g', 250, true, 1),
            ('500g', 500, true, 2),
            ('1kg', 1000, true, 3)
        ON CONFLICT (label) DO NOTHING");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DELETE FROM weight_option WHERE label IN ('250g', '500g', '1kg')");
        $this->addSql("DELETE FROM category WHERE slug IN ('cafe', 'the', 'accessoires', 'equipement')");
    }
}
