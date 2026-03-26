<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Add show_flavor_notes and show_terroir toggle fields for tea products
 */
final class Version20260205120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add show_flavor_notes and show_terroir boolean fields to control visibility on product page';
    }

    public function up(Schema $schema): void
    {
        // Add show_flavor_notes boolean field (default true for backward compatibility)
        $this->addSql('ALTER TABLE product ADD show_flavor_notes BOOLEAN NOT NULL DEFAULT true');

        // Add show_terroir boolean field (default true for backward compatibility)
        $this->addSql('ALTER TABLE product ADD show_terroir BOOLEAN NOT NULL DEFAULT true');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE product DROP show_flavor_notes');
        $this->addSql('ALTER TABLE product DROP show_terroir');
    }
}
