-- Reference schema of the Formly database (MySQL).
-- You do NOT need to run this: Spring Boot creates/updates these tables automatically
-- (spring.jpa.hibernate.ddl-auto=update). Use it for the report and for checking in MySQL Workbench.

CREATE TABLE forms (
  id              BIGINT NOT NULL AUTO_INCREMENT,
  title           VARCHAR(255),
  description     VARCHAR(2000),
  shareable_token VARCHAR(36) UNIQUE,
  created_at      DATETIME(6),
  PRIMARY KEY (id)
);

CREATE TABLE questions (
  id            BIGINT NOT NULL AUTO_INCREMENT,
  form_id       BIGINT,
  question_text VARCHAR(255),
  question_type VARCHAR(255),   -- Short Answer, Long Answer, Email, Dropdown, Radio Buttons, Checkboxes, Number
  required      BIT,
  options       VARCHAR(5000),  -- JSON text, for example ["Good","Bad"]
  PRIMARY KEY (id),
  FOREIGN KEY (form_id) REFERENCES forms(id)
);

CREATE TABLE submissions (
  id           BIGINT NOT NULL AUTO_INCREMENT,
  form_id      BIGINT,
  submitted_at DATETIME(6),
  PRIMARY KEY (id),
  FOREIGN KEY (form_id) REFERENCES forms(id)
);

CREATE TABLE responses (
  id            BIGINT NOT NULL AUTO_INCREMENT,
  submission_id BIGINT,
  question_id   BIGINT,
  answer        VARCHAR(5000),  -- checkbox answers are saved as one text joined with commas
  PRIMARY KEY (id),
  FOREIGN KEY (submission_id) REFERENCES submissions(id),
  FOREIGN KEY (question_id)   REFERENCES questions(id)
);
