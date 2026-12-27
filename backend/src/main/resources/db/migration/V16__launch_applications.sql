CREATE TABLE launch_applications (
    account_id binary(16) PRIMARY KEY,
    nickname varchar(30) NOT NULL,
    age integer NOT NULL CHECK (age BETWEEN 19 AND 80),
    contact_email varchar(254) NOT NULL,
    submitted_at timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT launch_applications_account_fk FOREIGN KEY (account_id)
        REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;
