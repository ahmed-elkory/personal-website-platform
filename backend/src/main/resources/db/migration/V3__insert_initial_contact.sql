-- Insert the initial singleton contact record.
-- The administrator must replace the placeholder email.

INSERT INTO contacts (
    singleton_id,
    email
)
VALUES (
           1,
           'contact-not-configured@example.invalid'
       );