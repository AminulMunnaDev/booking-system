-- CreateTable
CREATE TABLE `BusCounter` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `busId` INTEGER NULL,
    `city` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `landmark` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BusCounter_city_busId_idx`(`city`, `busId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TripStop` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tripId` INTEGER NOT NULL,
    `counterId` INTEGER NOT NULL,
    `type` ENUM('BOARDING', 'REST', 'DROPPING') NOT NULL,
    `stopTime` VARCHAR(191) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `TripStop_tripId_sortOrder_idx`(`tripId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AlterTable
ALTER TABLE `Booking` ADD COLUMN `boardingCounterId` INTEGER NULL,
    ADD COLUMN `droppingCounterId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `BusCounter` ADD CONSTRAINT `BusCounter_busId_fkey` FOREIGN KEY (`busId`) REFERENCES `Bus`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TripStop` ADD CONSTRAINT `TripStop_tripId_fkey` FOREIGN KEY (`tripId`) REFERENCES `Trip`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TripStop` ADD CONSTRAINT `TripStop_counterId_fkey` FOREIGN KEY (`counterId`) REFERENCES `BusCounter`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_boardingCounterId_fkey` FOREIGN KEY (`boardingCounterId`) REFERENCES `BusCounter`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_droppingCounterId_fkey` FOREIGN KEY (`droppingCounterId`) REFERENCES `BusCounter`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
