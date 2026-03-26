<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260115130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create certification table for product certifications';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE certification (
            id SERIAL PRIMARY KEY,
            label VARCHAR(255) NOT NULL,
            icon VARCHAR(50) NOT NULL,
            is_active BOOLEAN NOT NULL DEFAULT true,
            applies_to VARCHAR(20) NOT NULL DEFAULT \'both\',
            position INT DEFAULT 0,
            created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL
        )');

        $this->addSql("COMMENT ON COLUMN certification.created_at IS '(DC2Type:datetime_immutable)'");
        $this->addSql("COMMENT ON COLUMN certification.updated_at IS '(DC2Type:datetime_immutable)'");

        // Insert default certifications
        $this->addSql("INSERT INTO certification (label, icon, is_active, applies_to, position, created_at, updated_at) VALUES
            ('Agriculture Biologique', 'leaf', true, 'both', 1, NOW(), NOW()),
            ('Commerce Equitable', 'handshake', true, 'both', 2, NOW(), NOW()),
            ('Rainforest Alliance', 'frog', true, 'coffee', 3, NOW(), NOW()),
            ('UTZ Certified', 'check-circle', true, 'coffee', 4, NOW(), NOW()),
            ('Bio Suisse', 'seedling', true, 'both', 5, NOW(), NOW())
        ");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE certification');
    }
}
