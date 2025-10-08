/*
  Warnings:

  - You are about to drop the `pesquisa` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `caracteristica_dispositivo` DROP FOREIGN KEY `caracteristica_dispositivo_id_caracteristica_fkey`;

-- DropForeignKey
ALTER TABLE `favorito` DROP FOREIGN KEY `favorito_id_usuario_fkey`;

-- DropForeignKey
ALTER TABLE `pesquisa` DROP FOREIGN KEY `pesquisa_id_caracteristica_fkey`;

-- DropForeignKey
ALTER TABLE `pesquisa` DROP FOREIGN KEY `pesquisa_id_usuario_fkey`;

-- DropIndex
DROP INDEX `caracteristica_dispositivo_id_caracteristica_fkey` ON `caracteristica_dispositivo`;

-- DropIndex
DROP INDEX `favorito_id_usuario_fkey` ON `favorito`;

-- DropTable
DROP TABLE `pesquisa`;

-- CreateTable
CREATE TABLE `historico_pesquisa` (
    `id_historico` CHAR(36) NOT NULL,
    `id_usuario` CHAR(36) NOT NULL,
    `js_criterios` JSON NOT NULL,
    `dt_created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_historico`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `resultado_pesquisa` (
    `id_resultado` CHAR(36) NOT NULL,
    `id_historico` CHAR(36) NOT NULL,
    `id_dispositivo` CHAR(36) NOT NULL,
    `nb_match_score` DOUBLE NOT NULL,

    PRIMARY KEY (`id_resultado`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `caracteristica_dispositivo` ADD CONSTRAINT `caracteristica_dispositivo_id_caracteristica_fkey` FOREIGN KEY (`id_caracteristica`) REFERENCES `caracteristica`(`id_caracteristica`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historico_pesquisa` ADD CONSTRAINT `historico_pesquisa_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resultado_pesquisa` ADD CONSTRAINT `resultado_pesquisa_id_historico_fkey` FOREIGN KEY (`id_historico`) REFERENCES `historico_pesquisa`(`id_historico`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resultado_pesquisa` ADD CONSTRAINT `resultado_pesquisa_id_dispositivo_fkey` FOREIGN KEY (`id_dispositivo`) REFERENCES `dispositivo`(`id_dispositivo`) ON DELETE CASCADE ON UPDATE CASCADE;
