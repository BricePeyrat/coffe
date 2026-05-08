<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Create pickup_location table for store pickup feature
 */
final class Version20260422232000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create pickup_location table for in-store pickup delivery option';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE pickup_location (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            address VARCHAR(255) NOT NULL,
            zip_code VARCHAR(20) NOT NULL,
            city VARCHAR(100) NOT NULL,
            phone VARCHAR(30) DEFAULT NULL,
            email VARCHAR(255) DEFAULT NULL,
            is_own_shop BOOLEAN NOT NULL DEFAULT false,
            opening_hours JSON NOT NULL DEFAULT \'[]\',
            is_active BOOLEAN NOT NULL DEFAULT true,
            sort_order INT DEFAULT 0,
            google_maps_url VARCHAR(500) DEFAULT NULL,
            created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL
        )');
        $this->addSql('COMMENT ON COLUMN pickup_location.created_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('COMMENT ON COLUMN pickup_location.updated_at IS \'(DC2Type:datetime_immutable)\'');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE pickup_location');
    }
}
