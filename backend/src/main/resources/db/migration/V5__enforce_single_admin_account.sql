-- =====================================================
-- 5. SINGLE ADMINISTRATOR CONSTRAINT
-- Ensures that no more than one administrator exists.
-- =====================================================

ALTER TABLE users
    ADD COLUMN admin_role_guard VARCHAR(20)
        GENERATED ALWAYS AS (
            CASE
                WHEN role = 'ADMIN' THEN 'ADMIN'
                ELSE NULL
                END
            ) STORED;

ALTER TABLE users
    ADD CONSTRAINT uk_users_single_admin
        UNIQUE (admin_role_guard);