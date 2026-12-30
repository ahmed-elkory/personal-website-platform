-- =====================================================
-- 7. CONTACT MESSAGES
-- Stores messages submitted through the public contact form.
-- =====================================================

CREATE TABLE contact_messages (
                                  id BIGINT NOT NULL AUTO_INCREMENT,

                                  name VARCHAR(100) NOT NULL,
                                  email VARCHAR(254) NOT NULL,
                                  subject VARCHAR(150) NOT NULL,
                                  message TEXT NOT NULL,

                                  status VARCHAR(20) NOT NULL DEFAULT 'UNREAD',

                                  created_at TIMESTAMP(6) NOT NULL,
                                  updated_at TIMESTAMP(6) NOT NULL,

                                  PRIMARY KEY (id),

                                  CONSTRAINT chk_contact_messages_status
                                      CHECK (status IN ('UNREAD', 'READ', 'ARCHIVED')),

                                  INDEX idx_contact_messages_status_created
                                      (status, created_at)
);