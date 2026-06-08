-- ============================================================
-- PMS: Promotion and Marketing Subsystem - Database Schema
-- SwiftWheels Enterprises
-- ============================================================

CREATE DATABASE IF NOT EXISTS pms_db;
USE pms_db;

-- Users table (PK)
CREATE TABLE Users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  FullName VARCHAR(100) NOT NULL,
  Email VARCHAR(100) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  Role ENUM('admin', 'staff') DEFAULT 'staff',
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer table (FK → Users)
CREATE TABLE Customer (
  CustomerID INT AUTO_INCREMENT PRIMARY KEY,
  UserID INT NOT NULL,
  FirstName VARCHAR(50) NOT NULL,
  LastName VARCHAR(50) NOT NULL,
  Email VARCHAR(100) NOT NULL UNIQUE,
  Phone VARCHAR(20),
  Address TEXT,
  InterestedVehicleType VARCHAR(100),
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);

-- Vehicle table
CREATE TABLE Vehicle (
  VehicleID INT AUTO_INCREMENT PRIMARY KEY,
  Make VARCHAR(50) NOT NULL,
  Model VARCHAR(50) NOT NULL,
  Year INT NOT NULL,
  Price DECIMAL(12,2) NOT NULL,
  Type VARCHAR(50),
  Status ENUM('available', 'sold', 'rented') DEFAULT 'available',
  ImageURL VARCHAR(255),
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Promotion table (FK → Users)
CREATE TABLE Promotion (
  PromotionID INT AUTO_INCREMENT PRIMARY KEY,
  UserID INT NOT NULL,
  Title VARCHAR(100) NOT NULL,
  Description TEXT,
  DiscountPercent DECIMAL(5,2) NOT NULL,
  StartDate DATE NOT NULL,
  EndDate DATE NOT NULL,
  Status ENUM('active', 'inactive', 'expired') DEFAULT 'active',
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);

-- Promotion_Vehicle (linking table)
CREATE TABLE Promotion_Vehicle (
  PromotionVehicleID INT AUTO_INCREMENT PRIMARY KEY,
  PromotionID INT NOT NULL,
  VehicleID INT NOT NULL,
  FOREIGN KEY (PromotionID) REFERENCES Promotion(PromotionID) ON DELETE CASCADE,
  FOREIGN KEY (VehicleID) REFERENCES Vehicle(VehicleID) ON DELETE CASCADE,
  UNIQUE KEY unique_promotion_vehicle (PromotionID, VehicleID)
);

-- Seed admin user (password: admin123)
INSERT INTO Users (FullName, Email, Password, Role)
VALUES ('System Admin', 'admin@swiftwheels.com', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQkfAjkMBcGm1d0G8Lf1s0T3yXxOa', 'admin');
