<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260508100200 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create promo_code, promo_code_usage tables and order.promo_code_* columns';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE promo_code (
                id SERIAL PRIMARY KEY,
                code VARCHAR(64) NOT NULL,
                type VARCHAR(32) NOT NULL,
                value NUMERIC(10, 2) DEFAULT NULL,
                min_cart_amount NUMERIC(10, 2) DEFAULT NULL,
                free_gift_product_id INT DEFAULT NULL,
                starts_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                usage_limit INT DEFAULT NULL,
                usage_count INT NOT NULL DEFAULT 0,
                per_user_limit INT DEFAULT 1,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT promo_code_type_chk CHECK (type IN ('percentage', 'fixed', 'free_shipping', 'free_gift')),
                CONSTRAINT FK_promo_gift_product FOREIGN KEY (free_gift_product_id) REFERENCES product(id) ON DELETE SET NULL
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX uniq_promo_code_code ON promo_code(code)');
        $this->addSql('CREATE INDEX idx_promo_code_active ON promo_code(is_active, expires_at)');

        $this->addSql(<<<'SQL'
            CREATE TABLE promo_code_usage (
                id SERIAL PRIMARY KEY,
                promo_code_id INT NOT NULL,
                user_id INT DEFAULT NULL,
                order_id INT NOT NULL,
                used_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT FK_usage_promo FOREIGN KEY (promo_code_id) REFERENCES promo_code(id) ON DELETE CASCADE,
                CONSTRAINT FK_usage_user FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE SET NULL,
                CONSTRAINT FK_usage_order FOREIGN KEY (order_id) REFERENCES "order"(id) ON DELETE CASCADE
            )
        SQL);
        $this->addSql('CREATE INDEX idx_promo_usage_user_code ON promo_code_usage(promo_code_id, user_id)');
        $this->addSql('CREATE INDEX idx_promo_usage_order ON promo_code_usage(order_id)');

        $this->addSql('ALTER TABLE "order" ADD promo_code_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD applied_promo_code VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD applied_promo_label VARCHAR(255) DEFAULT NULL');
        $this->addSql(<<<'SQL'
            ALTER TABLE "order" ADD CONSTRAINT FK_order_promo_code
            FOREIGN KEY (promo_code_id) REFERENCES promo_code(id) ON DELETE SET NULL
        SQL);
        $this->addSql('CREATE INDEX idx_order_promo_code ON "order"(promo_code_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" DROP CONSTRAINT FK_order_promo_code');
        $this->addSql('DROP INDEX idx_order_promo_code');
        $this->addSql('ALTER TABLE "order" DROP applied_promo_label');
        $this->addSql('ALTER TABLE "order" DROP applied_promo_code');
        $this->addSql('ALTER TABLE "order" DROP promo_code_id');

        $this->addSql('DROP TABLE promo_code_usage');
        $this->addSql('DROP TABLE promo_code');
    }
}
