-- =====================================================
-- 1. USERS
-- Stores administrator authentication information.
-- =====================================================

CREATE TABLE users (
                       id BIGINT NOT NULL AUTO_INCREMENT,

                       email VARCHAR(254) NOT NULL,

                       password_hash VARCHAR(255) NOT NULL,

                       enabled BOOLEAN NOT NULL DEFAULT TRUE,

                       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                       updated_at TIMESTAMP NOT NULL
                           DEFAULT CURRENT_TIMESTAMP
                           ON UPDATE CURRENT_TIMESTAMP,

                       CONSTRAINT pk_users PRIMARY KEY (id),

                       CONSTRAINT uk_users_email UNIQUE (email)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;



-- =====================================================
-- 2. PROFILES
-- Stores the public portfolio profile information.
-- Only one profile record is allowed.
-- =====================================================

CREATE TABLE profiles (
                          id BIGINT NOT NULL AUTO_INCREMENT,

                          singleton_id TINYINT NOT NULL DEFAULT 1,

                          full_name_en VARCHAR(150) NOT NULL,
                          full_name_ar VARCHAR(150),

                          eyebrow_en VARCHAR(200),
                          eyebrow_ar VARCHAR(200),

                          headline_en VARCHAR(255) NOT NULL,
                          headline_ar VARCHAR(255),

                          bio_en VARCHAR(300),
                          bio_ar VARCHAR(300),

                          editorial_headline_en VARCHAR(255),
                          editorial_headline_ar VARCHAR(255),

                          philosophy_en TEXT,
                          philosophy_ar TEXT,

                          primary_cta_label_en VARCHAR(100),
                          primary_cta_label_ar VARCHAR(100),
                          primary_cta_target VARCHAR(500),

                          resume_label_en VARCHAR(100),
                          resume_label_ar VARCHAR(100),

                          resume_file_path VARCHAR(500),
                          profile_image_path VARCHAR(500),

                          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                          updated_at TIMESTAMP NOT NULL
                                                        DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT pk_profiles PRIMARY KEY (id),

                          CONSTRAINT uk_profiles_singleton_id UNIQUE (singleton_id)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;



-- =====================================================
-- 3. EXPERIENCES
-- Stores professional experience entries.
-- =====================================================

CREATE TABLE experiences (
                             id BIGINT NOT NULL AUTO_INCREMENT,

                             title_en VARCHAR(200) NOT NULL,
                             title_ar VARCHAR(200),

                             company_en VARCHAR(200) NOT NULL,
                             company_ar VARCHAR(200),

                             company_url VARCHAR(2048),

                             start_date VARCHAR(100) NOT NULL,
                             end_date VARCHAR(100),

                             is_current BOOLEAN NOT NULL,

                             achievements_en TEXT,
                             achievements_ar TEXT,

                             display_order INT NOT NULL DEFAULT 0,

                             created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                             updated_at TIMESTAMP NOT NULL
                                 DEFAULT CURRENT_TIMESTAMP
                                 ON UPDATE CURRENT_TIMESTAMP,

                             CONSTRAINT pk_experiences PRIMARY KEY (id),

                             CONSTRAINT chk_experiences_employment_dates
                                 CHECK (
                                     (is_current = TRUE AND end_date IS NULL)
                                         OR
                                     (is_current = FALSE AND end_date IS NOT NULL)
                                     ),

                             INDEX idx_experiences_display_order (display_order)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;



-- =====================================================
-- 4. PROJECTS
-- Stores portfolio project information.
-- =====================================================

CREATE TABLE projects (
                          id BIGINT NOT NULL AUTO_INCREMENT,

                          title VARCHAR(200) NOT NULL,
                          title_ar VARCHAR(200),

                          slug VARCHAR(200) NOT NULL,

                          category VARCHAR(120),
                          category_ar VARCHAR(120),

                          description TEXT NOT NULL,
                          description_ar TEXT,

                          problem_solved TEXT,
                          problem_solved_ar TEXT,

                          architecture_strategy TEXT,
                          architecture_strategy_ar TEXT,

                          repository_url VARCHAR(2048),
                          demo_url VARCHAR(2048),
                          image_url VARCHAR(2048),

                          status VARCHAR(20) NOT NULL,

                          featured BOOLEAN NOT NULL DEFAULT FALSE,
                          published BOOLEAN NOT NULL DEFAULT FALSE,

                          display_order INT NOT NULL DEFAULT 0,

                          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                          updated_at TIMESTAMP NOT NULL
                              DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT pk_projects PRIMARY KEY (id),

                          CONSTRAINT uk_projects_slug UNIQUE (slug),

                          INDEX idx_projects_published_display_order (published, display_order)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;



-- =====================================================
-- 5. CONTACTS
-- Stores public contact information.
-- Only one contact record is allowed.
-- =====================================================

CREATE TABLE contacts (
                          id BIGINT NOT NULL AUTO_INCREMENT,

                          singleton_id TINYINT NOT NULL DEFAULT 1,

                          email VARCHAR(254) NOT NULL,

                          location VARCHAR(200),

                          github_url VARCHAR(2048),
                          linkedin_url VARCHAR(2048),
                          x_url VARCHAR(2048),

                          form_headline_en VARCHAR(200),
                          form_headline_ar VARCHAR(200),

                          form_description_en TEXT,
                          form_description_ar TEXT,

                          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                          updated_at TIMESTAMP NOT NULL
                                                        DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

                          CONSTRAINT pk_contacts PRIMARY KEY (id),

                          CONSTRAINT uk_contacts_singleton_id UNIQUE (singleton_id)

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;


-- =====================================================
-- 6. EXPERIENCE TECHNOLOGIES
-- Stores technologies associated with each experience.
-- =====================================================

CREATE TABLE experience_technologies (
                                         id BIGINT NOT NULL AUTO_INCREMENT,

                                         experience_id BIGINT NOT NULL,

                                         technology VARCHAR(100)
                                             COLLATE utf8mb4_0900_ai_ci NOT NULL,

                                         display_order INT NOT NULL DEFAULT 0,

                                         created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                         updated_at TIMESTAMP NOT NULL
                                             DEFAULT CURRENT_TIMESTAMP
                                             ON UPDATE CURRENT_TIMESTAMP,

                                         CONSTRAINT pk_experience_technologies PRIMARY KEY (id),

                                         CONSTRAINT uk_experience_technologies_experience_technology
                                             UNIQUE (experience_id, technology),

                                         CONSTRAINT fk_experience_technologies_experience
                                             FOREIGN KEY (experience_id)
                                                 REFERENCES experiences (id)
                                                 ON DELETE CASCADE

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;



-- =====================================================
-- 7. PROJECT TECHNOLOGIES
-- Stores technologies associated with each project.
-- =====================================================

CREATE TABLE project_technologies (
                                      id BIGINT NOT NULL AUTO_INCREMENT,

                                      project_id BIGINT NOT NULL,

                                      technology VARCHAR(100)
                                          COLLATE utf8mb4_0900_ai_ci NOT NULL,

                                      display_order INT NOT NULL DEFAULT 0,

                                      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                      updated_at TIMESTAMP NOT NULL
                                          DEFAULT CURRENT_TIMESTAMP
                                          ON UPDATE CURRENT_TIMESTAMP,

                                      CONSTRAINT pk_project_technologies PRIMARY KEY (id),

                                      CONSTRAINT uk_project_technologies_project_technology
                                          UNIQUE (project_id, technology),

                                      CONSTRAINT fk_project_technologies_project
                                          FOREIGN KEY (project_id)
                                              REFERENCES projects (id)
                                              ON DELETE CASCADE

) ENGINE = InnoDB
  DEFAULT CHARACTER SET = utf8mb4;