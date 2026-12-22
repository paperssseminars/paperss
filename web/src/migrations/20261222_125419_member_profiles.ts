import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "members" ADD COLUMN "bio" varchar;
  ALTER TABLE "members" ADD COLUMN "portrait_id" integer;
  ALTER TABLE "members" ADD COLUMN "website" varchar;
  ALTER TABLE "_members_v" ADD COLUMN "version_bio" varchar;
  ALTER TABLE "_members_v" ADD COLUMN "version_portrait_id" integer;
  ALTER TABLE "_members_v" ADD COLUMN "version_website" varchar;
  ALTER TABLE "members" ADD CONSTRAINT "members_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_members_v" ADD CONSTRAINT "_members_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "members_portrait_idx" ON "members" USING btree ("portrait_id");
  CREATE INDEX "_members_v_version_version_portrait_idx" ON "_members_v" USING btree ("version_portrait_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "members" DROP CONSTRAINT "members_portrait_id_media_id_fk";
  
  ALTER TABLE "_members_v" DROP CONSTRAINT "_members_v_version_portrait_id_media_id_fk";
  
  DROP INDEX "members_portrait_idx";
  DROP INDEX "_members_v_version_version_portrait_idx";
  ALTER TABLE "members" DROP COLUMN "bio";
  ALTER TABLE "members" DROP COLUMN "portrait_id";
  ALTER TABLE "members" DROP COLUMN "website";
  ALTER TABLE "_members_v" DROP COLUMN "version_bio";
  ALTER TABLE "_members_v" DROP COLUMN "version_portrait_id";
  ALTER TABLE "_members_v" DROP COLUMN "version_website";`)
}
