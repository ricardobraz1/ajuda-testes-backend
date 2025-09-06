-- CreateTable
CREATE TABLE `Dispositivo` (
    `id_dispositivo` CHAR(36) NOT NULL,
    `tx_fabricante` VARCHAR(100) NOT NULL,
    `tx_modelo` VARCHAR(100) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Dispositivo_tx_fabricante_idx`(`tx_fabricante`),
    INDEX `Dispositivo_tx_modelo_idx`(`tx_modelo`),
    PRIMARY KEY (`id_dispositivo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
