/*
  Warnings:

  - Added the required column `tx_celular` to the `usuario` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tx_email` to the `usuario` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tx_password` to the `usuario` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `usuario` ADD COLUMN `tx_celular` VARCHAR(15) NOT NULL,
    ADD COLUMN `tx_email` VARCHAR(100) NOT NULL,
    ADD COLUMN `tx_password` VARCHAR(255) NOT NULL,
    MODIFY `tx_nome` VARCHAR(100) NOT NULL;
