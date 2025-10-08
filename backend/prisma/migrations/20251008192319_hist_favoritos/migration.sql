/*
  Warnings:

  - The primary key for the `caracteristica_dispositivo` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id_dispositivo` on the `caracteristica_dispositivo` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - You are about to alter the column `id_caracteristica` on the `caracteristica_dispositivo` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - You are about to drop the column `id_caracteristica` on the `favorito` table. All the data in the column will be lost.
  - You are about to alter the column `id_usuario` on the `favorito` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - You are about to alter the column `id_dispositivo` on the `favorito` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - A unique constraint covering the columns `[id_usuario,id_dispositivo]` on the table `favorito` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `id_historico` to the `favorito` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `caracteristica_dispositivo` DROP FOREIGN KEY `caracteristica_dispositivo_id_caracteristica_fkey`;

-- DropForeignKey
ALTER TABLE `caracteristica_dispositivo` DROP FOREIGN KEY `caracteristica_dispositivo_id_dispositivo_fkey`;

-- DropForeignKey
ALTER TABLE `favorito` DROP FOREIGN KEY `favorito_id_dispositivo_fkey`;

-- DropForeignKey
ALTER TABLE `favorito` DROP FOREIGN KEY `favorito_id_dispositivo_id_caracteristica_fkey`;

-- DropForeignKey
ALTER TABLE `favorito` DROP FOREIGN KEY `favorito_id_usuario_fkey`;

-- DropIndex
DROP INDEX `caracteristica_dispositivo_id_caracteristica_fkey` ON `caracteristica_dispositivo`;

-- DropIndex
DROP INDEX `favorito_id_dispositivo_id_caracteristica_fkey` ON `favorito`;

-- DropIndex
DROP INDEX `favorito_id_usuario_fkey` ON `favorito`;

-- AlterTable
ALTER TABLE `caracteristica_dispositivo` DROP PRIMARY KEY,
    MODIFY `id_dispositivo` CHAR(36) NOT NULL,
    MODIFY `id_caracteristica` CHAR(36) NOT NULL,
    ADD PRIMARY KEY (`id_dispositivo`, `id_caracteristica`);

-- AlterTable
ALTER TABLE `favorito` DROP COLUMN `id_caracteristica`,
    ADD COLUMN `id_historico` CHAR(36) NOT NULL,
    MODIFY `id_usuario` CHAR(36) NOT NULL,
    MODIFY `id_dispositivo` CHAR(36) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `favorito_id_usuario_id_dispositivo_key` ON `favorito`(`id_usuario`, `id_dispositivo`);

-- AddForeignKey
ALTER TABLE `caracteristica_dispositivo` ADD CONSTRAINT `caracteristica_dispositivo_id_caracteristica_fkey` FOREIGN KEY (`id_caracteristica`) REFERENCES `caracteristica`(`id_caracteristica`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `caracteristica_dispositivo` ADD CONSTRAINT `caracteristica_dispositivo_id_dispositivo_fkey` FOREIGN KEY (`id_dispositivo`) REFERENCES `dispositivo`(`id_dispositivo`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_dispositivo_fkey` FOREIGN KEY (`id_dispositivo`) REFERENCES `dispositivo`(`id_dispositivo`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_historico_fkey` FOREIGN KEY (`id_historico`) REFERENCES `historico_pesquisa`(`id_historico`) ON DELETE CASCADE ON UPDATE CASCADE;
