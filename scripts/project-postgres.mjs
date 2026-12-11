// The check's own Postgres, for a project whose ci.json lists
// "services": ["postgres"] (scripts/project-ci.mjs, readCiConfig). Browser
// verification (scripts/project-verify.mjs) starts one for the product, and
// the project's install and tests (scripts/project-ci.mjs, runProjects) get
// one of their own, so tests written against a real database run in the check
// instead of skipping themselves. Each job installs PostgreSQL first
// (.github/workflows/project-ci.yml, project-repo-ci.yml).
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A local Postgres over TLS, as a managed host would offer it. Uses the
// PostgreSQL installed on the runner; returns the connection settings.
// What a project's build and start see of the check's Postgres. Both names
// point at the same database: projects run migrations and other session-level
// work on DATABASE_URL_UNPOOLED, as on their Vercel deployments
// (knowledge/guidelines/architecture-design.md, Storage). Live 2026-12-02: a
// build that migrates on DATABASE_URL_UNPOOLED failed here with only
// DATABASE_URL set, and the Tester recorded it as a product defect.
export const VERIFY_DATABASE_URL = "postgres://app:verify@localhost:54329/verify";

export function postgresEnv(workDir) {
  return {
    DATABASE_URL: VERIFY_DATABASE_URL,
    DATABASE_URL_UNPOOLED: VERIFY_DATABASE_URL,
    PGSSLROOTCERT: `${workDir}/postgres-ca.crt`,
    NODE_EXTRA_CA_CERTS: `${workDir}/postgres-ca.crt`,
  };
}

export function startPostgres(workDir) {
  // Any installed version; the newest first.
  const versions = existsSync("/usr/lib/postgresql") ? readdirSync("/usr/lib/postgresql").filter((name) => /^\d+$/.test(name)).sort((a, b) => Number(b) - Number(a)) : [];
  const bin = versions.map((version) => `/usr/lib/postgresql/${version}/bin`).find((dir) => existsSync(`${dir}/initdb`));
  if (!bin) throw new Error("PostgreSQL is not installed on this runner");
  const dir = join(workDir, "postgres");
  mkdirSync(join(dir, "certs"), { recursive: true });
  const certs = join(dir, "certs");
  const run = (command) => {
    const result = spawnSync("bash", ["-c", command], { encoding: "utf8" });
    if (result.status !== 0) throw new Error(`${command.split(" ")[0]} failed: ${result.stderr}`);
  };
  run(`cd ${certs} && openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -days 2 -subj "/CN=Verification CA" 2>/dev/null`);
  run(`cd ${certs} && openssl req -newkey rsa:2048 -nodes -keyout server.key -out server.csr -subj "/CN=localhost" 2>/dev/null`);
  writeFileSync(join(certs, "ext.cnf"), "subjectAltName=DNS:localhost,IP:127.0.0.1\n");
  run(`cd ${certs} && openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 2 -extfile ext.cnf 2>/dev/null`);
  chmodSync(join(certs, "server.key"), 0o600);
  writeFileSync(join(dir, "password"), "verify\n");
  // The runner's temporary folder must be readable by the postgres user.
  const asPostgres = process.getuid?.() === 0 ? (command) => `su postgres -c '${command}'` : (command) => `sudo -u postgres bash -c '${command}'`;
  run(process.getuid?.() === 0 ? `chown -R postgres:postgres ${dir} && chmod 755 ${workDir}` : `sudo chown -R postgres:postgres ${dir} && chmod 755 ${workDir}`);
  run(asPostgres(`${bin}/initdb -D ${dir}/data -A scram-sha-256 --pwfile=${dir}/password -U app >/dev/null`));
  const conf = [`port = 54329`, `listen_addresses = '127.0.0.1'`, `ssl = on`, `ssl_cert_file = '${certs}/server.crt'`, `ssl_key_file = '${certs}/server.key'`, `unix_socket_directories = '${dir}'`].join("\n");
  writeFileSync(join(workDir, "postgres-extra.conf"), `${conf}\n`);
  run(asPostgres(`cat ${workDir}/postgres-extra.conf >> ${dir}/data/postgresql.conf`));
  run(asPostgres(`${bin}/pg_ctl -D ${dir}/data -l ${dir}/log -w start >/dev/null`));
  run(`PGPASSWORD=verify psql "host=127.0.0.1 port=54329 user=app dbname=postgres sslmode=require" -qc "create database verify"`);
  run(process.getuid?.() === 0 ? `cp ${certs}/ca.crt ${workDir}/postgres-ca.crt && chmod 644 ${workDir}/postgres-ca.crt` : `sudo cp ${certs}/ca.crt ${workDir}/postgres-ca.crt && sudo chmod 644 ${workDir}/postgres-ca.crt`);
  const admin = `PGPASSWORD=verify psql "host=127.0.0.1 port=54329 user=app dbname=postgres sslmode=require" -q`;
  return {
    reset: () => run(`${admin} -c "drop database if exists verify with (force)" -c "create database verify"`),
    env: postgresEnv(workDir),
    stop: () => spawnSync("bash", ["-c", asPostgres(`${bin}/pg_ctl -D ${dir}/data -m fast stop >/dev/null`)]),
  };
}

// The database folder belongs to the postgres user; cleaning up never fails
// the check.
export function removeWork(work) {
  try {
    rmSync(work, { recursive: true, force: true });
  } catch {
    spawnSync("bash", ["-c", `${process.getuid?.() === 0 ? "" : "sudo "}rm -rf '${work}'`]);
  }
}
