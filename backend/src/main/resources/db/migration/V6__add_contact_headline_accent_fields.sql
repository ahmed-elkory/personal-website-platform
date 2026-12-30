-- Add separate accent text fields for the bilingual public contact heading.
-- Existing headline values are preserved.

ALTER TABLE contacts
    ADD COLUMN form_headline_accent_en VARCHAR(200) NULL,
    ADD COLUMN form_headline_accent_ar VARCHAR(200) NULL;
