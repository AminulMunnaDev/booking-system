-- AlterTable
ALTER TABLE `Booking` ADD COLUMN `cancelledAt` DATETIME(3) NULL,
    ADD COLUMN `cancelledBy` VARCHAR(191) NULL,
    ADD COLUMN `cancelReason` VARCHAR(191) NULL,
    ADD COLUMN `cancelledSeats` VARCHAR(191) NULL;
