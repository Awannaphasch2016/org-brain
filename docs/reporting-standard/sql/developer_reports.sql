-- Report history store: Neon project "org-brain", branch "production", database "developer_reports".
-- A database of its own, separate from the app's "neondb". Report history lives here, never in a repository.
-- Created 2026-12-11. Both history tables are append-only: UPDATE, DELETE and TRUNCATE are refused.

CREATE TABLE report_revisions (
  id bigserial PRIMARY KEY,
  project_id text NOT NULL,
  report_id text NOT NULL,
  revision integer NOT NULL CHECK (revision >= 1),
  standard_version text NOT NULL,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  content jsonb NOT NULL,
  content_sha256 text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (report_id, revision)
);
COMMENT ON TABLE report_revisions IS 'Every published revision of every report, in order. Append-only.';

CREATE TABLE developer_reports (
  id bigserial PRIMARY KEY,
  project_id text NOT NULL,
  report_id text NOT NULL UNIQUE,
  revision integer NOT NULL,
  standard_version text NOT NULL,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  content jsonb NOT NULL,
  content_sha256 text NOT NULL,
  acknowledged_at timestamptz NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (report_id, revision) REFERENCES report_revisions (report_id, revision)
);
COMMENT ON TABLE developer_reports IS 'The exact report revision the owner acknowledged with I caught up. One row per reporting cycle. Immutable.';

CREATE TABLE reporting_cursor (
  project_id text PRIMARY KEY,
  last_collected_at timestamptz NOT NULL,
  last_report_id text NOT NULL REFERENCES developer_reports (report_id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE reporting_cursor IS 'Per project: the cutoff of the last acknowledged report. The next cycle collects from here.';

CREATE FUNCTION refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% is append-only: % refused', TG_TABLE_NAME, TG_OP; END $$;
CREATE TRIGGER report_revisions_immutable BEFORE UPDATE OR DELETE ON report_revisions FOR EACH ROW EXECUTE FUNCTION refuse_change();
CREATE TRIGGER developer_reports_immutable BEFORE UPDATE OR DELETE ON developer_reports FOR EACH ROW EXECUTE FUNCTION refuse_change();
CREATE TRIGGER report_revisions_no_truncate BEFORE TRUNCATE ON report_revisions EXECUTE FUNCTION refuse_change();
CREATE TRIGGER developer_reports_no_truncate BEFORE TRUNCATE ON developer_reports EXECUTE FUNCTION refuse_change();

-- Recording a revision (on every publish):
--   INSERT INTO report_revisions (project_id, report_id, revision, standard_version, period_start, period_end, content, content_sha256)
--   VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, encode(sha256(convert_to($7, 'UTF8')), 'hex'));
-- Archiving on "I caught up" (one transaction), copying the revision the owner acknowledged:
--   INSERT INTO developer_reports (project_id, report_id, revision, standard_version, period_start, period_end, content, content_sha256, acknowledged_at)
--     SELECT project_id, report_id, revision, standard_version, period_start, period_end, content, content_sha256, $ack_time
--     FROM report_revisions WHERE report_id = $report_id AND revision = $acknowledged_revision;
--   INSERT INTO reporting_cursor (project_id, last_collected_at, last_report_id) VALUES ($project_id, $period_end, $report_id)
--     ON CONFLICT (project_id) DO UPDATE SET last_collected_at = EXCLUDED.last_collected_at, last_report_id = EXCLUDED.last_report_id, updated_at = now();
