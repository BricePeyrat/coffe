<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Add multi-channel and POS integration fields
 */
final class Version20260422230000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add externalId, channel, source, and vat fields for POS/caisse integration';
    }

    public function up(Schema $schema): void
    {
        // User: externalId (unique, nullable) + channel (default 'web')
        $this->addSql('ALTER TABLE "user" ADD external_id VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE "user" ADD channel VARCHAR(20) NOT NULL DEFAULT \'web\'');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_8D93D6499F75D7B0 ON "user" (external_id)');

        // Product: externalId (unique, nullable) + vat (nullable)
        $this->addSql('ALTER TABLE product ADD external_id VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE product ADD vat NUMERIC(5, 2) DEFAULT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_D34A04AD9F75D7B0 ON product (external_id)');

        // Order: source (default 'web') + externalId (nullable)
        $this->addSql('ALTER TABLE "order" ADD source VARCHAR(20) NOT NULL DEFAULT \'web\'');
        $this->addSql('ALTER TABLE "order" ADD external_id VARCHAR(255) DEFAULT NULL');

        // OrderItem: vatRate (nullable)
        $this->addSql('ALTER TABLE order_item ADD vat_rate NUMERIC(5, 2) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // OrderItem
        $this->addSql('ALTER TABLE order_item DROP vat_rate');

        // Order
        $this->addSql('ALTER TABLE "order" DROP source');
        $this->addSql('ALTER TABLE "order" DROP external_id');

        // Product
        $this->addSql('DROP INDEX UNIQ_D34A04AD9F75D7B0');
        $this->addSql('ALTER TABLE product DROP external_id');
        $this->addSql('ALTER TABLE product DROP vat');

        // User
        $this->addSql('DROP INDEX UNIQ_8D93D6499F75D7B0');
        $this->addSql('ALTER TABLE "user" DROP external_id');
        $this->addSql('ALTER TABLE "user" DROP channel');
    }
}
