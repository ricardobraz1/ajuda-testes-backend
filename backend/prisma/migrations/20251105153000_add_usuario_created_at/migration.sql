-- Adiciona campo de data de criação para usuários
ALTER TABLE `usuario`
ADD COLUMN `dt_created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

