-- Allow contact messages to be moved to trash.
-- Existing messages and their statuses remain unchanged.

ALTER TABLE contact_messages
DROP CHECK chk_contact_messages_status;

ALTER TABLE contact_messages
    ADD CONSTRAINT chk_contact_messages_status
        CHECK (
            status IN ('UNREAD', 'READ', 'ARCHIVED', 'TRASHED')
            );