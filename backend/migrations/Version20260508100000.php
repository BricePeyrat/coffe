<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Email verification fields on user (PR1 Milestone 1).
 *
 * Mirrors the password reset token pattern (Version20260507000000) — separate
 * fields so an email-verify token can never be repurposed as a password reset.
 */
final class Version20260508100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add email_verify_token, email_verify_token_expires_at, email_verify_sent_at on user';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "user" ADD email_verify_token VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "user" ADD email_verify_token_expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "user" ADD email_verify_sent_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_user_email_verify_token ON "user" (email_verify_token)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX UNIQ_user_email_verify_token');
        $this->addSql('ALTER TABLE "user" DROP email_verify_token');
        $this->addSql('ALTER TABLE "user" DROP email_verify_token_expires_at');
        $this->addSql('ALTER TABLE "user" DROP email_verify_sent_at');
    }
}
