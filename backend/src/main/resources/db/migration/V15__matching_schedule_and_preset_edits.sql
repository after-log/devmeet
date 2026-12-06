ALTER TABLE matching_settings
    ADD COLUMN refresh_time time NOT NULL DEFAULT '00:00:00',
    ADD COLUMN held_day date NULL,
    ADD COLUMN resume_day date NULL;

ALTER TABLE matching_presets
    ADD COLUMN superseded_at timestamp(6) NULL;
