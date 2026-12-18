PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`date` text,
	`start_at` text,
	`end_at` text,
	`all_day` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'To do' NOT NULL,
	`priority` text DEFAULT 'Normal' NOT NULL,
	`category` text DEFAULT 'Personal' NOT NULL,
	`estimate` integer,
	`recurrence` text DEFAULT 'Never' NOT NULL,
	`goal` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_tasks`("id", "title", "notes", "date", "start_at", "end_at", "all_day", "status", "priority", "category", "estimate", "recurrence", "goal", "sort_order", "created_at", "updated_at") SELECT "id", "title", "notes", "date", "start_at", "end_at", "all_day", "status", "priority", "category", "estimate", "recurrence", "goal", "sort_order", "created_at", "updated_at" FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tasks_date_idx` ON `tasks` (`date`);--> statement-breakpoint
CREATE INDEX `tasks_status_idx` ON `tasks` (`status`);