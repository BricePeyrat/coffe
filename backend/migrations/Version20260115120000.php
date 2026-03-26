<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260115120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add unlimited stock, ideal moments array, show astringency and show body fields';
    }

    public function up(Schema $schema): void
    {
        // Add unlimited_stock boolean field
        $this->addSql('ALTER TABLE product ADD unlimited_stock BOOLEAN NOT NULL DEFAULT false');

        // Add ideal_moments JSON field for multi-select
        $this->addSql('ALTER TABLE product ADD ideal_moments JSON DEFAULT NULL');

        // Add show_astringency boolean field
        $this->addSql('ALTER TABLE product ADD show_astringency BOOLEAN NOT NULL DEFAULT true');

        // Add show_body boolean field
        $this->addSql('ALTER TABLE product ADD show_body BOOLEAN NOT NULL DEFAULT true');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE product DROP unlimited_stock');
        $this->addSql('ALTER TABLE product DROP ideal_moments');
        $this->addSql('ALTER TABLE product DROP show_astringency');
        $this->addSql('ALTER TABLE product DROP show_body');
    }
}
