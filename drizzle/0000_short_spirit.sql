CREATE TABLE `daily_vocabulary` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`cefr_level` text NOT NULL,
	`position` integer NOT NULL,
	`word` text NOT NULL,
	`kk` text NOT NULL,
	`zh` text NOT NULL,
	`opposite` text NOT NULL,
	`opposite_kk` text NOT NULL,
	`opposite_zh` text NOT NULL,
	`example` text NOT NULL,
	`example_zh` text NOT NULL,
	`tag` text NOT NULL,
	`source_url` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_vocabulary_date_level_position_unique` ON `daily_vocabulary` (`date`,`cefr_level`,`position`);