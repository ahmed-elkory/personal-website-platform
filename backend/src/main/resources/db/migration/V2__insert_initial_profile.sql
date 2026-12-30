-- Insert the initial singleton profile record.
-- The profile content can be updated later through the admin interface.

INSERT INTO profiles (
    singleton_id,
    full_name_en,
    headline_en
)
VALUES (
           1,
           'Profile not configured',
           'Profile not configured'
       );