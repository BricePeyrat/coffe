<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Add delivery/shipping fields for Mondial Relay and pickup locations
 */
final class Version20260422231000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add delivery type, pickup point, tracking and shipping label fields to order table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" ADD delivery_type VARCHAR(30) NOT NULL DEFAULT \'standard\'');
        $this->addSql('ALTER TABLE "order" ADD delivery_status VARCHAR(30) NOT NULL DEFAULT \'pending\'');
        $this->addSql('ALTER TABLE "order" ADD pickup_point_id VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD pickup_point_name VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD pickup_point_address VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD pickup_point_city VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD pickup_point_zip_code VARCHAR(20) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD tracking_number VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD shipping_label_path VARCHAR(500) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" DROP delivery_type');
        $this->addSql('ALTER TABLE "order" DROP delivery_status');
        $this->addSql('ALTER TABLE "order" DROP pickup_point_id');
        $this->addSql('ALTER TABLE "order" DROP pickup_point_name');
        $this->addSql('ALTER TABLE "order" DROP pickup_point_address');
        $this->addSql('ALTER TABLE "order" DROP pickup_point_city');
        $this->addSql('ALTER TABLE "order" DROP pickup_point_zip_code');
        $this->addSql('ALTER TABLE "order" DROP tracking_number');
        $this->addSql('ALTER TABLE "order" DROP shipping_label_path');
    }
}
