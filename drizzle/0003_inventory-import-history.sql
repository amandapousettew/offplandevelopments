CREATE TABLE `inventory_imports` (
	`id` text PRIMARY KEY NOT NULL,
	`project` text NOT NULL,
	`file` text NOT NULL,
	`actor` text NOT NULL,
	`created` text NOT NULL,
	`row_count` integer NOT NULL,
	`changes` text NOT NULL
);
