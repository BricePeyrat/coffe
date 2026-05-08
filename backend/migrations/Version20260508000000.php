<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Order status CHECK constraint + missing indexes (Phase 3 hardening)
 *
 * - Adds DB-level enum check on order.status (controller already validates,
 *   but DB constraint protects against direct/legacy writes).
 * - Adds cart.session_id index (anonymous cart lookups go via this column).
 * - Adds composite (user_id, created_at DESC) index on order for fast user
 *   order history (the most common admin/account query).
 */
final class Version20260508000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Order status CHECK + cart/order indexes';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            ALTER TABLE "order"
            ADD CONSTRAINT order_status_chk
            CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'))
        SQL);

        $this->addSql('CREATE INDEX IF NOT EXISTS idx_cart_session_id ON cart(session_id)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_order_user_created ON "order"(user_id, created_at DESC)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IF EXISTS idx_order_user_created');
        $this->addSql('DROP INDEX IF EXISTS idx_cart_session_id');
        $this->addSql('ALTER TABLE "order" DROP CONSTRAINT IF EXISTS order_status_chk');
    }
}
