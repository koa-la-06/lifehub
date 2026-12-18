CREATE TABLE `day_notes` (
	`date` text PRIMARY KEY NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`for_tomorrow` text DEFAULT '' NOT NULL,
	`priorities` text DEFAULT '[]' NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `important_dates` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`kind` text DEFAULT 'Other' NOT NULL,
	`date` text NOT NULL,
	`repeats_yearly` integer DEFAULT false NOT NULL,
	`year_known` integer,
	`remind_offsets` text DEFAULT '[1,0]' NOT NULL,
	`remind_time` text DEFAULT '09:00' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `month_notes` (
	`year` integer NOT NULL,
	`month` integer NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`year`, `month`)
);
--> statement-breakpoint
CREATE TABLE `reminder_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`important_date_id` text NOT NULL,
	`occurrence_date` text NOT NULL,
	`offset_days` integer NOT NULL,
	`fired_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tasks` (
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
INSERT INTO tasks (id, title, notes, date, start_at, end_at, all_day, status, priority, category, estimate, recurrence, goal, sort_order, created_at, updated_at)
SELECT id,
	   title,
	   COALESCE(json_extract(payload, '$.notes'), ''),
	COALESCE(record_date, substr(json_extract(payload, '$.startAt'), 1, 10)),
	   json_extract(payload, '$.startAt'),
	   json_extract(payload, '$.endAt'),
	   COALESCE(json_extract(payload, '$.allDay'), 0),
	   COALESCE(status, 'To do'),
	   COALESCE(json_extract(payload, '$.priority'), 'Normal'),
	   COALESCE(json_extract(payload, '$.category'), 'Personal'),
	   CAST(json_extract(payload, '$.estimate') AS INTEGER),
	   COALESCE(json_extract(payload, '$.recurrence'), 'Never'),
	   json_extract(payload, '$.goal'),
	   0,
	   created_at,
	   updated_at
FROM records
WHERE collection = 'tasks' AND deleted_at IS NULL;
