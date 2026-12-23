ALTER TABLE users
  ADD COLUMN role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer' AFTER name,
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER role,
  ADD COLUMN phone VARCHAR(20) NULL AFTER is_active,
  ADD COLUMN default_address VARCHAR(255) NULL AFTER phone,
  ADD INDEX idx_users_role_active (role, is_active);
