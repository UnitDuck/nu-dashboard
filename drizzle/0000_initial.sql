CREATE TABLE `alert_batches` (
	`id` integer PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`changes` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `alert_deliveries` (
	`batch_id` integer NOT NULL,
	`channel` text NOT NULL,
	`status` text NOT NULL,
	`attempt_count` integer DEFAULT 0 NOT NULL,
	`next_attempt_at` integer,
	`sent_at` integer,
	PRIMARY KEY(`batch_id`, `channel`),
	FOREIGN KEY (`batch_id`) REFERENCES `alert_batches`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "alert_deliveries_channel" CHECK("alert_deliveries"."channel" = 'message'),
	CONSTRAINT "alert_deliveries_status" CHECK("alert_deliveries"."status" in ('pending', 'sent', 'failed'))
);
--> statement-breakpoint
CREATE TABLE `assignments` (
	`moodle_id` integer PRIMARY KEY NOT NULL,
	`course_id` integer NOT NULL,
	`title` text NOT NULL,
	`url` text,
	`due_at` integer,
	`submitted` integer,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`moodle_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`moodle_id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`url` text
);
--> statement-breakpoint
CREATE TABLE `exam_watches` (
	`id` integer PRIMARY KEY NOT NULL,
	`course_id` integer NOT NULL,
	`grade_item_id` integer,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`status` text NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`moodle_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`course_id`,`grade_item_id`) REFERENCES `grade_items`(`course_id`,`moodle_id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "exam_watches_window" CHECK("exam_watches"."ends_at" > "exam_watches"."starts_at"),
	CONSTRAINT "exam_watches_status" CHECK("exam_watches"."status" in ('active', 'stopped', 'expired', 'completed'))
);
--> statement-breakpoint
CREATE TABLE `grade_items` (
	`course_id` integer NOT NULL,
	`moodle_id` integer NOT NULL,
	`title` text NOT NULL,
	`kind` text,
	`score` real,
	`max_score` real,
	`category_name` text,
	`weight_percent` real,
	`visible` integer DEFAULT true NOT NULL,
	PRIMARY KEY(`course_id`, `moodle_id`),
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`moodle_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sync_status` (
	`id` integer PRIMARY KEY NOT NULL,
	`scope` text NOT NULL,
	`course_id` integer,
	`last_attempted_at` integer NOT NULL,
	`last_successful_at` integer,
	`last_error_code` text,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`moodle_id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sync_status_scope_course" CHECK(
    ("sync_status"."scope" = 'courses' and "sync_status"."course_id" is null)
    or ("sync_status"."scope" in ('assignments', 'gradebook') and "sync_status"."course_id" is not null)
  )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sync_status_global_scope` ON `sync_status` (`scope`) WHERE "sync_status"."course_id" is null;--> statement-breakpoint
CREATE UNIQUE INDEX `sync_status_course_scope` ON `sync_status` (`scope`,`course_id`);
