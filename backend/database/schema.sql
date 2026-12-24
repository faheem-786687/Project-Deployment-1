-- AquaGuard reference MySQL schema.
-- The application initializer at src/database/init.js is the repeat-safe installer.
-- It creates the configured DB_NAME and executes equivalent CREATE TABLE IF NOT EXISTS statements.
-- This file is provided for schema review/documentation; do not manually create tables when using db:init.

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','operator','viewer') NOT NULL DEFAULT 'operator',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sites (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(255) NOT NULL,
  description TEXT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sites_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_sites_name(name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS devices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  site_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  device_key CHAR(36) NOT NULL UNIQUE,
  device_type ENUM('flow_meter','pressure_sensor','smart_meter','combined') NOT NULL DEFAULT 'combined',
  flow_threshold DECIMAL(12,3) NOT NULL DEFAULT 30,
  min_pressure DECIMAL(12,3) NOT NULL DEFAULT 0.5,
  status ENUM('active','maintenance','inactive') NOT NULL DEFAULT 'active',
  last_seen DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_devices_site FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE,
  INDEX idx_devices_site(site_id),
  INDEX idx_devices_status(status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS readings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  flow_rate DECIMAL(12,3) NOT NULL,
  pressure DECIMAL(12,3) NULL,
  total_litres DECIMAL(16,3) NULL,
  recorded_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_readings_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  INDEX idx_readings_device_time(device_id, recorded_at),
  INDEX idx_readings_time(recorded_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alerts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  reading_id BIGINT UNSIGNED NULL,
  severity ENUM('low','medium','high','critical') NOT NULL,
  alert_type ENUM('high_flow','low_pressure','manual') NOT NULL,
  message VARCHAR(500) NOT NULL,
  status ENUM('open','acknowledged','resolved') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acknowledged_at DATETIME NULL,
  resolved_at DATETIME NULL,
  CONSTRAINT fk_alerts_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  CONSTRAINT fk_alerts_reading FOREIGN KEY (reading_id) REFERENCES readings(id) ON DELETE SET NULL,
  INDEX idx_alerts_status_time(status, created_at)
) ENGINE=InnoDB;
