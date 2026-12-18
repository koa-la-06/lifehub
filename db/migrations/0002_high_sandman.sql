CREATE INDEX `important_dates_date_idx` ON `important_dates` (`date`);--> statement-breakpoint
CREATE UNIQUE INDEX `reminder_log_occurrence_unique` ON `reminder_log` (`important_date_id`,`occurrence_date`,`offset_days`);--> statement-breakpoint
CREATE INDEX `tasks_date_idx` ON `tasks` (`date`);--> statement-breakpoint
CREATE INDEX `tasks_status_idx` ON `tasks` (`status`);