CREATE TABLE IF NOT EXISTS `course_files` (
	`key` text NOT NULL,
	`idx` integer NOT NULL,
	`mime` text NOT NULL,
	`name` text NOT NULL,
	`data` blob NOT NULL,
	PRIMARY KEY(`key`, `idx`)
);
