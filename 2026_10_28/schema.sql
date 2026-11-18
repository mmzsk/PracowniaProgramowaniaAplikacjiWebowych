CREATE DATABASE IF NOT EXISTS zielony_sad
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE zielony_sad;

CREATE TABLE IF NOT EXISTS messages (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    imie          VARCHAR(100)  NOT NULL,
    nazwisko      VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL,
    wiadomosc     TEXT          NOT NULL,
    data_wyslania TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
