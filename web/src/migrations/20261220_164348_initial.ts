import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_seminars_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__seminars_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_applications_months" AS ENUM('October', 'November', 'December', 'January', 'February', 'March', 'April', 'May', 'No preference');
  CREATE TYPE "public"."enum_applications_status" AS ENUM('Received', 'Under review', 'Accepted', 'Rejected', 'Deferred');
  CREATE TYPE "public"."enum_applications_semester" AS ENUM('Fall', 'Spring', 'No preference');
  CREATE TYPE "public"."enum_applications_format" AS ENUM('In person', 'Online', 'Both', 'No preference');
  CREATE TYPE "public"."enum__applications_v_version_months" AS ENUM('October', 'November', 'December', 'January', 'February', 'March', 'April', 'May', 'No preference');
  CREATE TYPE "public"."enum__applications_v_version_status" AS ENUM('Received', 'Under review', 'Accepted', 'Rejected', 'Deferred');
  CREATE TYPE "public"."enum__applications_v_version_semester" AS ENUM('Fall', 'Spring', 'No preference');
  CREATE TYPE "public"."enum__applications_v_version_format" AS ENUM('In person', 'Online', 'Both', 'No preference');
  CREATE TYPE "public"."enum_members_status" AS ENUM('Active', 'Former');
  CREATE TYPE "public"."enum__members_v_version_status" AS ENUM('Active', 'Former');
  CREATE TYPE "public"."enum_payload_upload_sessions_status" AS ENUM('pending', 'active', 'completed', 'failed', 'cancelled');
  CREATE TYPE "public"."enum_payload_upload_sessions_operation" AS ENUM('create', 'update');
  CREATE TYPE "public"."enum_payload_upload_sessions_cancel_reason" AS ENUM('user', 'expired');
  CREATE TYPE "public"."enum_payload_llm_instructions_entity_type" AS ENUM('collection', 'global');
  CREATE TABLE "seminars" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"speaker" varchar,
  	"day" varchar,
  	"period" varchar,
  	"start" varchar,
  	"end" varchar,
  	"venue" varchar,
  	"online" varchar,
  	"cancelled" boolean DEFAULT false,
  	"historical" boolean DEFAULT false,
  	"affiliation" varchar,
  	"position" varchar,
  	"portrait_id" integer,
  	"photo" varchar,
  	"bio" varchar,
  	"profile" varchar,
  	"coauthors" varchar,
  	"abstract" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_seminars_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "seminars_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_seminars_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_speaker" varchar,
  	"version_day" varchar,
  	"version_period" varchar,
  	"version_start" varchar,
  	"version_end" varchar,
  	"version_venue" varchar,
  	"version_online" varchar,
  	"version_cancelled" boolean DEFAULT false,
  	"version_historical" boolean DEFAULT false,
  	"version_affiliation" varchar,
  	"version_position" varchar,
  	"version_portrait_id" integer,
  	"version_photo" varchar,
  	"version_bio" varchar,
  	"version_profile" varchar,
  	"version_coauthors" varchar,
  	"version_abstract" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__seminars_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_seminars_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "applications_coauthors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"affiliation" varchar NOT NULL,
  	"position" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "applications_months" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_applications_months",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_applications_status" DEFAULT 'Received' NOT NULL,
  	"notes" varchar,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"affiliation" varchar NOT NULL,
  	"position" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"abstract" varchar NOT NULL,
  	"semester" "enum_applications_semester" NOT NULL,
  	"format" "enum_applications_format" NOT NULL,
  	"call_title" varchar NOT NULL,
  	"submitted_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "applications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_applications_v_version_coauthors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"affiliation" varchar NOT NULL,
  	"position" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_applications_v_version_months" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__applications_v_version_months",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_applications_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_status" "enum__applications_v_version_status" DEFAULT 'Received' NOT NULL,
  	"version_notes" varchar,
  	"version_first_name" varchar NOT NULL,
  	"version_last_name" varchar NOT NULL,
  	"version_email" varchar NOT NULL,
  	"version_affiliation" varchar NOT NULL,
  	"version_position" varchar NOT NULL,
  	"version_title" varchar NOT NULL,
  	"version_abstract" varchar NOT NULL,
  	"version_semester" "enum__applications_v_version_semester" NOT NULL,
  	"version_format" "enum__applications_v_version_format" NOT NULL,
  	"version_call_title" varchar NOT NULL,
  	"version_submitted_at" timestamp(3) with time zone NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_applications_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"_stored" boolean,
  	"_transforms" jsonb,
  	"original_filename" varchar,
  	"original_url" varchar,
  	"original_mime_type" varchar,
  	"original_filesize" numeric,
  	"original_width" numeric,
  	"original_height" numeric,
  	"original_prefix" varchar,
  	"original__objectkey" varchar,
  	"original__stored" boolean
  );
  
  CREATE TABLE "media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_media_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_alt" varchar NOT NULL,
  	"version_prefix" varchar DEFAULT '',
  	"version__objectkey" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version__stored" boolean,
  	"version__transforms" jsonb,
  	"version_original_filename" varchar,
  	"version_original_url" varchar,
  	"version_original_mime_type" varchar,
  	"version_original_filesize" numeric,
  	"version_original_width" numeric,
  	"version_original_height" numeric,
  	"version_original_prefix" varchar,
  	"version_original__objectkey" varchar,
  	"version_original__stored" boolean,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_media_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "members" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"affiliation" varchar,
  	"status" "enum_members_status" DEFAULT 'Active' NOT NULL,
  	"founder" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "members_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_members_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_affiliation" varchar,
  	"version_status" "enum__members_v_version_status" DEFAULT 'Active' NOT NULL,
  	"version_founder" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_members_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "accounts_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"refresh_count" numeric,
  	"refreshed_at" timestamp(3) with time zone,
  	"label" varchar,
  	"type" varchar,
  	"metadata" jsonb
  );
  
  CREATE TABLE "accounts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "accounts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_accounts_v_version_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"refresh_count" numeric,
  	"refreshed_at" timestamp(3) with time zone,
  	"label" varchar,
  	"type" varchar,
  	"metadata" jsonb
  );
  
  CREATE TABLE "_accounts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_email" varchar NOT NULL,
  	"version_reset_password_token" varchar,
  	"version_reset_password_expiration" timestamp(3) with time zone,
  	"version_salt" varchar,
  	"version_hash" varchar,
  	"version_reset_password_requested_at" timestamp(3) with time zone,
  	"version_login_attempts" numeric DEFAULT 0,
  	"version_lock_until" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_accounts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"seminars_id" integer,
  	"applications_id" integer,
  	"media_id" integer,
  	"members_id" integer,
  	"accounts_id" integer
  );
  
  CREATE TABLE "payload_upload_sessions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_payload_upload_sessions_status" NOT NULL,
  	"owner_collection" varchar NOT NULL,
  	"owner_i_d" varchar NOT NULL,
  	"collection_slug" varchar NOT NULL,
  	"operation" "enum_payload_upload_sessions_operation" NOT NULL,
  	"target_i_d" varchar,
  	"reserved_filename" varchar,
  	"reservation_key" varchar NOT NULL,
  	"file" jsonb NOT NULL,
  	"storage" jsonb NOT NULL,
  	"transfer" jsonb NOT NULL,
  	"error" jsonb,
  	"intent" jsonb,
  	"cancel_reason" "enum_payload_upload_sessions_cancel_reason",
  	"document_i_d" varchar,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"last_activity_at" timestamp(3) with time zone NOT NULL,
  	"finalizing_until" timestamp(3) with time zone,
  	"file_references_valid_until" timestamp(3) with time zone,
  	"storage_completed_at" timestamp(3) with time zone,
  	"completed_at" timestamp(3) with time zone,
  	"cancelled_at" timestamp(3) with time zone,
  	"cleanup_completed_at" timestamp(3) with time zone,
  	"staging_cleanup_due_at" timestamp(3) with time zone,
  	"staging_cleanup_attempts" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions" (
  	"id" varchar PRIMARY KEY NOT NULL,
  	"entity_slug" varchar NOT NULL,
  	"entity_type" "enum_payload_llm_instructions_entity_type" NOT NULL,
  	"additional_instructions" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_llm_instructions_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" varchar NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "call_deadlines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"day" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "call" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"open" boolean DEFAULT false,
  	"title" varchar NOT NULL,
  	"description" jsonb NOT NULL,
  	"requirements" jsonb NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "call_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_call_v_version_deadlines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"day" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_call_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_open" boolean DEFAULT false,
  	"version_title" varchar NOT NULL,
  	"version_description" jsonb NOT NULL,
  	"version_requirements" jsonb NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_call_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"about" varchar NOT NULL,
  	"venue" varchar NOT NULL,
  	"attendance" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "settings_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  CREATE TABLE "_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_email" varchar NOT NULL,
  	"version_about" varchar NOT NULL,
  	"version_venue" varchar NOT NULL,
  	"version_attendance" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_settings_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"accounts_id" integer
  );
  
  ALTER TABLE "seminars" ADD CONSTRAINT "seminars_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seminars_rels" ADD CONSTRAINT "seminars_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."seminars"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seminars_rels" ADD CONSTRAINT "seminars_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seminars_v" ADD CONSTRAINT "_seminars_v_parent_id_seminars_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."seminars"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_seminars_v" ADD CONSTRAINT "_seminars_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_seminars_v_rels" ADD CONSTRAINT "_seminars_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_seminars_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seminars_v_rels" ADD CONSTRAINT "_seminars_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_coauthors" ADD CONSTRAINT "applications_coauthors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_months" ADD CONSTRAINT "applications_months_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_rels" ADD CONSTRAINT "applications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "applications_rels" ADD CONSTRAINT "applications_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v_version_coauthors" ADD CONSTRAINT "_applications_v_version_coauthors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_applications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v_version_months" ADD CONSTRAINT "_applications_v_version_months_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_applications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v" ADD CONSTRAINT "_applications_v_parent_id_applications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."applications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_applications_v_rels" ADD CONSTRAINT "_applications_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_applications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_applications_v_rels" ADD CONSTRAINT "_applications_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v" ADD CONSTRAINT "_media_v_parent_id_media_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_media_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_media_v_rels" ADD CONSTRAINT "_media_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "members_rels" ADD CONSTRAINT "members_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "members_rels" ADD CONSTRAINT "members_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_members_v" ADD CONSTRAINT "_members_v_parent_id_members_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_members_v_rels" ADD CONSTRAINT "_members_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_members_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_members_v_rels" ADD CONSTRAINT "_members_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accounts_sessions" ADD CONSTRAINT "accounts_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accounts_rels" ADD CONSTRAINT "accounts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "accounts_rels" ADD CONSTRAINT "accounts_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accounts_v_version_sessions" ADD CONSTRAINT "_accounts_v_version_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_accounts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accounts_v" ADD CONSTRAINT "_accounts_v_parent_id_accounts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_accounts_v_rels" ADD CONSTRAINT "_accounts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_accounts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_accounts_v_rels" ADD CONSTRAINT "_accounts_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seminars_fk" FOREIGN KEY ("seminars_id") REFERENCES "public"."seminars"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_applications_fk" FOREIGN KEY ("applications_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_members_fk" FOREIGN KEY ("members_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_llm_instructions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_llm_instructions_rels" ADD CONSTRAINT "payload_llm_instructions_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "call_deadlines" ADD CONSTRAINT "call_deadlines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."call"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "call_rels" ADD CONSTRAINT "call_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."call"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "call_rels" ADD CONSTRAINT "call_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_call_v_version_deadlines" ADD CONSTRAINT "_call_v_version_deadlines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_call_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_call_v_rels" ADD CONSTRAINT "_call_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_call_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_call_v_rels" ADD CONSTRAINT "_call_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_rels" ADD CONSTRAINT "settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_rels" ADD CONSTRAINT "settings_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_settings_v_rels" ADD CONSTRAINT "_settings_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_settings_v_rels" ADD CONSTRAINT "_settings_v_rels_accounts_fk" FOREIGN KEY ("accounts_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "seminars_day_idx" ON "seminars" USING btree ("day");
  CREATE INDEX "seminars_portrait_idx" ON "seminars" USING btree ("portrait_id");
  CREATE INDEX "seminars_updated_at_idx" ON "seminars" USING btree ("updated_at");
  CREATE INDEX "seminars_created_at_idx" ON "seminars" USING btree ("created_at");
  CREATE INDEX "seminars__status_idx" ON "seminars" USING btree ("_status");
  CREATE INDEX "seminars_rels_order_idx" ON "seminars_rels" USING btree ("order");
  CREATE INDEX "seminars_rels_parent_idx" ON "seminars_rels" USING btree ("parent_id");
  CREATE INDEX "seminars_rels_path_idx" ON "seminars_rels" USING btree ("path");
  CREATE INDEX "seminars_rels_accounts_id_idx" ON "seminars_rels" USING btree ("accounts_id");
  CREATE INDEX "_seminars_v_parent_idx" ON "_seminars_v" USING btree ("parent_id");
  CREATE INDEX "_seminars_v_version_version_day_idx" ON "_seminars_v" USING btree ("version_day");
  CREATE INDEX "_seminars_v_version_version_portrait_idx" ON "_seminars_v" USING btree ("version_portrait_id");
  CREATE INDEX "_seminars_v_version_version_updated_at_idx" ON "_seminars_v" USING btree ("version_updated_at");
  CREATE INDEX "_seminars_v_version_version_created_at_idx" ON "_seminars_v" USING btree ("version_created_at");
  CREATE INDEX "_seminars_v_version_version__status_idx" ON "_seminars_v" USING btree ("version__status");
  CREATE INDEX "_seminars_v_created_at_idx" ON "_seminars_v" USING btree ("created_at");
  CREATE INDEX "_seminars_v_updated_at_idx" ON "_seminars_v" USING btree ("updated_at");
  CREATE INDEX "_seminars_v_latest_idx" ON "_seminars_v" USING btree ("latest");
  CREATE INDEX "_seminars_v_rels_order_idx" ON "_seminars_v_rels" USING btree ("order");
  CREATE INDEX "_seminars_v_rels_parent_idx" ON "_seminars_v_rels" USING btree ("parent_id");
  CREATE INDEX "_seminars_v_rels_path_idx" ON "_seminars_v_rels" USING btree ("path");
  CREATE INDEX "_seminars_v_rels_accounts_id_idx" ON "_seminars_v_rels" USING btree ("accounts_id");
  CREATE INDEX "applications_coauthors_order_idx" ON "applications_coauthors" USING btree ("_order");
  CREATE INDEX "applications_coauthors_parent_id_idx" ON "applications_coauthors" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "applications_coauthors_parent_uuid_idx" ON "applications_coauthors" USING btree ("_parent_id","_uuid");
  CREATE INDEX "applications_months_order_idx" ON "applications_months" USING btree ("order");
  CREATE INDEX "applications_months_parent_idx" ON "applications_months" USING btree ("parent_id");
  CREATE INDEX "applications_updated_at_idx" ON "applications" USING btree ("updated_at");
  CREATE INDEX "applications_created_at_idx" ON "applications" USING btree ("created_at");
  CREATE INDEX "applications_rels_order_idx" ON "applications_rels" USING btree ("order");
  CREATE INDEX "applications_rels_parent_idx" ON "applications_rels" USING btree ("parent_id");
  CREATE INDEX "applications_rels_path_idx" ON "applications_rels" USING btree ("path");
  CREATE INDEX "applications_rels_accounts_id_idx" ON "applications_rels" USING btree ("accounts_id");
  CREATE INDEX "_applications_v_version_coauthors_order_idx" ON "_applications_v_version_coauthors" USING btree ("_order");
  CREATE INDEX "_applications_v_version_coauthors_parent_id_idx" ON "_applications_v_version_coauthors" USING btree ("_parent_id");
  CREATE INDEX "_applications_v_version_months_order_idx" ON "_applications_v_version_months" USING btree ("order");
  CREATE INDEX "_applications_v_version_months_parent_idx" ON "_applications_v_version_months" USING btree ("parent_id");
  CREATE INDEX "_applications_v_parent_idx" ON "_applications_v" USING btree ("parent_id");
  CREATE INDEX "_applications_v_version_version_updated_at_idx" ON "_applications_v" USING btree ("version_updated_at");
  CREATE INDEX "_applications_v_version_version_created_at_idx" ON "_applications_v" USING btree ("version_created_at");
  CREATE INDEX "_applications_v_created_at_idx" ON "_applications_v" USING btree ("created_at");
  CREATE INDEX "_applications_v_updated_at_idx" ON "_applications_v" USING btree ("updated_at");
  CREATE INDEX "_applications_v_rels_order_idx" ON "_applications_v_rels" USING btree ("order");
  CREATE INDEX "_applications_v_rels_parent_idx" ON "_applications_v_rels" USING btree ("parent_id");
  CREATE INDEX "_applications_v_rels_path_idx" ON "_applications_v_rels" USING btree ("path");
  CREATE INDEX "_applications_v_rels_accounts_id_idx" ON "_applications_v_rels" USING btree ("accounts_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_original_original_filename_idx" ON "media" USING btree ("original_filename");
  CREATE INDEX "media_rels_order_idx" ON "media_rels" USING btree ("order");
  CREATE INDEX "media_rels_parent_idx" ON "media_rels" USING btree ("parent_id");
  CREATE INDEX "media_rels_path_idx" ON "media_rels" USING btree ("path");
  CREATE INDEX "media_rels_accounts_id_idx" ON "media_rels" USING btree ("accounts_id");
  CREATE INDEX "_media_v_parent_idx" ON "_media_v" USING btree ("parent_id");
  CREATE INDEX "_media_v_version_version_updated_at_idx" ON "_media_v" USING btree ("version_updated_at");
  CREATE INDEX "_media_v_version_version_created_at_idx" ON "_media_v" USING btree ("version_created_at");
  CREATE INDEX "_media_v_version_version_filename_idx" ON "_media_v" USING btree ("version_filename");
  CREATE INDEX "_media_v_version_original_version_original_filename_idx" ON "_media_v" USING btree ("version_original_filename");
  CREATE INDEX "_media_v_created_at_idx" ON "_media_v" USING btree ("created_at");
  CREATE INDEX "_media_v_updated_at_idx" ON "_media_v" USING btree ("updated_at");
  CREATE INDEX "_media_v_rels_order_idx" ON "_media_v_rels" USING btree ("order");
  CREATE INDEX "_media_v_rels_parent_idx" ON "_media_v_rels" USING btree ("parent_id");
  CREATE INDEX "_media_v_rels_path_idx" ON "_media_v_rels" USING btree ("path");
  CREATE INDEX "_media_v_rels_accounts_id_idx" ON "_media_v_rels" USING btree ("accounts_id");
  CREATE INDEX "members_updated_at_idx" ON "members" USING btree ("updated_at");
  CREATE INDEX "members_created_at_idx" ON "members" USING btree ("created_at");
  CREATE INDEX "members_rels_order_idx" ON "members_rels" USING btree ("order");
  CREATE INDEX "members_rels_parent_idx" ON "members_rels" USING btree ("parent_id");
  CREATE INDEX "members_rels_path_idx" ON "members_rels" USING btree ("path");
  CREATE INDEX "members_rels_accounts_id_idx" ON "members_rels" USING btree ("accounts_id");
  CREATE INDEX "_members_v_parent_idx" ON "_members_v" USING btree ("parent_id");
  CREATE INDEX "_members_v_version_version_updated_at_idx" ON "_members_v" USING btree ("version_updated_at");
  CREATE INDEX "_members_v_version_version_created_at_idx" ON "_members_v" USING btree ("version_created_at");
  CREATE INDEX "_members_v_created_at_idx" ON "_members_v" USING btree ("created_at");
  CREATE INDEX "_members_v_updated_at_idx" ON "_members_v" USING btree ("updated_at");
  CREATE INDEX "_members_v_rels_order_idx" ON "_members_v_rels" USING btree ("order");
  CREATE INDEX "_members_v_rels_parent_idx" ON "_members_v_rels" USING btree ("parent_id");
  CREATE INDEX "_members_v_rels_path_idx" ON "_members_v_rels" USING btree ("path");
  CREATE INDEX "_members_v_rels_accounts_id_idx" ON "_members_v_rels" USING btree ("accounts_id");
  CREATE INDEX "accounts_sessions_order_idx" ON "accounts_sessions" USING btree ("_order");
  CREATE INDEX "accounts_sessions_parent_id_idx" ON "accounts_sessions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "accounts_sessions_parent_uuid_idx" ON "accounts_sessions" USING btree ("_parent_id","_uuid");
  CREATE INDEX "accounts_updated_at_idx" ON "accounts" USING btree ("updated_at");
  CREATE INDEX "accounts_created_at_idx" ON "accounts" USING btree ("created_at");
  CREATE UNIQUE INDEX "accounts_email_idx" ON "accounts" USING btree ("email");
  CREATE INDEX "accounts_rels_order_idx" ON "accounts_rels" USING btree ("order");
  CREATE INDEX "accounts_rels_parent_idx" ON "accounts_rels" USING btree ("parent_id");
  CREATE INDEX "accounts_rels_path_idx" ON "accounts_rels" USING btree ("path");
  CREATE INDEX "accounts_rels_accounts_id_idx" ON "accounts_rels" USING btree ("accounts_id");
  CREATE INDEX "_accounts_v_version_sessions_order_idx" ON "_accounts_v_version_sessions" USING btree ("_order");
  CREATE INDEX "_accounts_v_version_sessions_parent_id_idx" ON "_accounts_v_version_sessions" USING btree ("_parent_id");
  CREATE INDEX "_accounts_v_parent_idx" ON "_accounts_v" USING btree ("parent_id");
  CREATE INDEX "_accounts_v_version_version_updated_at_idx" ON "_accounts_v" USING btree ("version_updated_at");
  CREATE INDEX "_accounts_v_version_version_created_at_idx" ON "_accounts_v" USING btree ("version_created_at");
  CREATE INDEX "_accounts_v_version_version_email_idx" ON "_accounts_v" USING btree ("version_email");
  CREATE INDEX "_accounts_v_created_at_idx" ON "_accounts_v" USING btree ("created_at");
  CREATE INDEX "_accounts_v_updated_at_idx" ON "_accounts_v" USING btree ("updated_at");
  CREATE INDEX "_accounts_v_rels_order_idx" ON "_accounts_v_rels" USING btree ("order");
  CREATE INDEX "_accounts_v_rels_parent_idx" ON "_accounts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_accounts_v_rels_path_idx" ON "_accounts_v_rels" USING btree ("path");
  CREATE INDEX "_accounts_v_rels_accounts_id_idx" ON "_accounts_v_rels" USING btree ("accounts_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_seminars_id_idx" ON "payload_locked_documents_rels" USING btree ("seminars_id");
  CREATE INDEX "payload_locked_documents_rels_applications_id_idx" ON "payload_locked_documents_rels" USING btree ("applications_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_members_id_idx" ON "payload_locked_documents_rels" USING btree ("members_id");
  CREATE INDEX "payload_locked_documents_rels_accounts_id_idx" ON "payload_locked_documents_rels" USING btree ("accounts_id");
  CREATE INDEX "payload_upload_sessions_status_idx" ON "payload_upload_sessions" USING btree ("status");
  CREATE INDEX "payload_upload_sessions_owner_collection_idx" ON "payload_upload_sessions" USING btree ("owner_collection");
  CREATE INDEX "payload_upload_sessions_owner_i_d_idx" ON "payload_upload_sessions" USING btree ("owner_i_d");
  CREATE INDEX "payload_upload_sessions_reserved_filename_idx" ON "payload_upload_sessions" USING btree ("reserved_filename");
  CREATE UNIQUE INDEX "payload_upload_sessions_reservation_key_idx" ON "payload_upload_sessions" USING btree ("reservation_key");
  CREATE INDEX "payload_upload_sessions_expires_at_idx" ON "payload_upload_sessions" USING btree ("expires_at");
  CREATE INDEX "payload_upload_sessions_cleanup_completed_at_idx" ON "payload_upload_sessions" USING btree ("cleanup_completed_at");
  CREATE INDEX "payload_upload_sessions_staging_cleanup_due_at_idx" ON "payload_upload_sessions" USING btree ("staging_cleanup_due_at");
  CREATE INDEX "payload_upload_sessions_updated_at_idx" ON "payload_upload_sessions" USING btree ("updated_at");
  CREATE INDEX "payload_upload_sessions_created_at_idx" ON "payload_upload_sessions" USING btree ("created_at");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_accounts_id_idx" ON "payload_preferences_rels" USING btree ("accounts_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_entity_slug_idx" ON "payload_llm_instructions" USING btree ("entity_slug");
  CREATE INDEX "payload_llm_instructions_updated_at_idx" ON "payload_llm_instructions" USING btree ("updated_at");
  CREATE INDEX "payload_llm_instructions_created_at_idx" ON "payload_llm_instructions" USING btree ("created_at");
  CREATE INDEX "payload_llm_instructions_rels_order_idx" ON "payload_llm_instructions_rels" USING btree ("order");
  CREATE INDEX "payload_llm_instructions_rels_parent_idx" ON "payload_llm_instructions_rels" USING btree ("parent_id");
  CREATE INDEX "payload_llm_instructions_rels_path_idx" ON "payload_llm_instructions_rels" USING btree ("path");
  CREATE INDEX "payload_llm_instructions_rels_accounts_id_idx" ON "payload_llm_instructions_rels" USING btree ("accounts_id");
  CREATE INDEX "call_deadlines_order_idx" ON "call_deadlines" USING btree ("_order");
  CREATE INDEX "call_deadlines_parent_id_idx" ON "call_deadlines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "call_deadlines_parent_uuid_idx" ON "call_deadlines" USING btree ("_parent_id","_uuid");
  CREATE INDEX "call_rels_order_idx" ON "call_rels" USING btree ("order");
  CREATE INDEX "call_rels_parent_idx" ON "call_rels" USING btree ("parent_id");
  CREATE INDEX "call_rels_path_idx" ON "call_rels" USING btree ("path");
  CREATE INDEX "call_rels_accounts_id_idx" ON "call_rels" USING btree ("accounts_id");
  CREATE INDEX "_call_v_version_deadlines_order_idx" ON "_call_v_version_deadlines" USING btree ("_order");
  CREATE INDEX "_call_v_version_deadlines_parent_id_idx" ON "_call_v_version_deadlines" USING btree ("_parent_id");
  CREATE INDEX "_call_v_created_at_idx" ON "_call_v" USING btree ("created_at");
  CREATE INDEX "_call_v_updated_at_idx" ON "_call_v" USING btree ("updated_at");
  CREATE INDEX "_call_v_rels_order_idx" ON "_call_v_rels" USING btree ("order");
  CREATE INDEX "_call_v_rels_parent_idx" ON "_call_v_rels" USING btree ("parent_id");
  CREATE INDEX "_call_v_rels_path_idx" ON "_call_v_rels" USING btree ("path");
  CREATE INDEX "_call_v_rels_accounts_id_idx" ON "_call_v_rels" USING btree ("accounts_id");
  CREATE INDEX "settings_rels_order_idx" ON "settings_rels" USING btree ("order");
  CREATE INDEX "settings_rels_parent_idx" ON "settings_rels" USING btree ("parent_id");
  CREATE INDEX "settings_rels_path_idx" ON "settings_rels" USING btree ("path");
  CREATE INDEX "settings_rels_accounts_id_idx" ON "settings_rels" USING btree ("accounts_id");
  CREATE INDEX "_settings_v_created_at_idx" ON "_settings_v" USING btree ("created_at");
  CREATE INDEX "_settings_v_updated_at_idx" ON "_settings_v" USING btree ("updated_at");
  CREATE INDEX "_settings_v_rels_order_idx" ON "_settings_v_rels" USING btree ("order");
  CREATE INDEX "_settings_v_rels_parent_idx" ON "_settings_v_rels" USING btree ("parent_id");
  CREATE INDEX "_settings_v_rels_path_idx" ON "_settings_v_rels" USING btree ("path");
  CREATE INDEX "_settings_v_rels_accounts_id_idx" ON "_settings_v_rels" USING btree ("accounts_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "seminars" CASCADE;
  DROP TABLE "seminars_rels" CASCADE;
  DROP TABLE "_seminars_v" CASCADE;
  DROP TABLE "_seminars_v_rels" CASCADE;
  DROP TABLE "applications_coauthors" CASCADE;
  DROP TABLE "applications_months" CASCADE;
  DROP TABLE "applications" CASCADE;
  DROP TABLE "applications_rels" CASCADE;
  DROP TABLE "_applications_v_version_coauthors" CASCADE;
  DROP TABLE "_applications_v_version_months" CASCADE;
  DROP TABLE "_applications_v" CASCADE;
  DROP TABLE "_applications_v_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_rels" CASCADE;
  DROP TABLE "_media_v" CASCADE;
  DROP TABLE "_media_v_rels" CASCADE;
  DROP TABLE "members" CASCADE;
  DROP TABLE "members_rels" CASCADE;
  DROP TABLE "_members_v" CASCADE;
  DROP TABLE "_members_v_rels" CASCADE;
  DROP TABLE "accounts_sessions" CASCADE;
  DROP TABLE "accounts" CASCADE;
  DROP TABLE "accounts_rels" CASCADE;
  DROP TABLE "_accounts_v_version_sessions" CASCADE;
  DROP TABLE "_accounts_v" CASCADE;
  DROP TABLE "_accounts_v_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_upload_sessions" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "payload_llm_instructions" CASCADE;
  DROP TABLE "payload_llm_instructions_rels" CASCADE;
  DROP TABLE "call_deadlines" CASCADE;
  DROP TABLE "call" CASCADE;
  DROP TABLE "call_rels" CASCADE;
  DROP TABLE "_call_v_version_deadlines" CASCADE;
  DROP TABLE "_call_v" CASCADE;
  DROP TABLE "_call_v_rels" CASCADE;
  DROP TABLE "settings" CASCADE;
  DROP TABLE "settings_rels" CASCADE;
  DROP TABLE "_settings_v" CASCADE;
  DROP TABLE "_settings_v_rels" CASCADE;
  DROP TYPE "public"."enum_seminars_status";
  DROP TYPE "public"."enum__seminars_v_version_status";
  DROP TYPE "public"."enum_applications_months";
  DROP TYPE "public"."enum_applications_status";
  DROP TYPE "public"."enum_applications_semester";
  DROP TYPE "public"."enum_applications_format";
  DROP TYPE "public"."enum__applications_v_version_months";
  DROP TYPE "public"."enum__applications_v_version_status";
  DROP TYPE "public"."enum__applications_v_version_semester";
  DROP TYPE "public"."enum__applications_v_version_format";
  DROP TYPE "public"."enum_members_status";
  DROP TYPE "public"."enum__members_v_version_status";
  DROP TYPE "public"."enum_payload_upload_sessions_status";
  DROP TYPE "public"."enum_payload_upload_sessions_operation";
  DROP TYPE "public"."enum_payload_upload_sessions_cancel_reason";
  DROP TYPE "public"."enum_payload_llm_instructions_entity_type";`)
}
