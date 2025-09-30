/*
  Warnings:

  - A unique constraint covering the columns `[tx_email]` on the table `usuario` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[tx_celular]` on the table `usuario` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `usuario` MODIFY `tx_tipo` CHAR(1) NOT NULL DEFAULT '1';

-- CreateIndex
CREATE INDEX `dispositivo_tx_modelo_idx` ON `dispositivo`(`tx_modelo`);

-- CreateIndex
CREATE UNIQUE INDEX `usuario_tx_email_key` ON `usuario`(`tx_email`);

-- CreateIndex
CREATE UNIQUE INDEX `usuario_tx_celular_key` ON `usuario`(`tx_celular`);

-- CreateIndex
CREATE INDEX `usuario_tx_username_idx` ON `usuario`(`tx_username`);
