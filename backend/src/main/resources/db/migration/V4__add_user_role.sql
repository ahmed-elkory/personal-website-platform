-- =====================================================
-- 4. USER ROLE
-- Defines explicit authorization roles for users.
-- =====================================================

ALTER TABLE users
    ADD COLUMN role VARCHAR(20) NOT NULL
    AFTER enabled;

ALTER TABLE users
    ADD CONSTRAINT chk_users_role
        CHECK (role IN ('ADMIN'));
