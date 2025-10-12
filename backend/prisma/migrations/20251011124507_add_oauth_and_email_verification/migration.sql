-- AlterTable
ALTER TABLE `usuario` ADD COLUMN `dt_email_verificado` DATETIME(3) NULL,
    ADD COLUMN `fl_email_verificado` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `conta_oauth` (
    `id_conta` CHAR(36) NOT NULL,
    `tx_provedor` VARCHAR(40) NOT NULL,
    `tx_provedor_id` VARCHAR(100) NOT NULL,
    `tx_email_provedor` VARCHAR(100) NULL,
    `tx_foto_perfil` VARCHAR(255) NULL,
    `tx_access_token` TEXT NULL,
    `tx_refresh_token` TEXT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `dt_created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `conta_oauth_id_usuario_idx`(`id_usuario`),
    UNIQUE INDEX `conta_oauth_tx_provedor_tx_provedor_id_key`(`tx_provedor`, `tx_provedor_id`),
    PRIMARY KEY (`id_conta`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_verification_token` (
    `id_token` CHAR(36) NOT NULL,
    `tx_token` CHAR(64) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `dt_expires_at` DATETIME(3) NOT NULL,
    `dt_created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `email_verification_token_tx_token_key`(`tx_token`),
    INDEX `email_verification_token_id_usuario_idx`(`id_usuario`),
    PRIMARY KEY (`id_token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `conta_oauth` ADD CONSTRAINT `conta_oauth_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `email_verification_token` ADD CONSTRAINT `email_verification_token_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;
