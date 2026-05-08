<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: server-side wishlist (PR2 Milestone 1).
 *
 * UNIQUE(user_id, product_id) prevents duplicates at the DB level so the
 * controller's POST can be safely idempotent.
 */
final class Version20260508100100 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create favorite table (server-side wishlist)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE favorite (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                product_id INT NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT FK_favorite_user FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
                CONSTRAINT FK_favorite_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE
            )
        SQL);

        $this->addSql('CREATE UNIQUE INDEX uniq_favorite_user_product ON favorite(user_id, product_id)');
        $this->addSql('CREATE INDEX idx_favorite_user ON favorite(user_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE favorite');
    }
}
