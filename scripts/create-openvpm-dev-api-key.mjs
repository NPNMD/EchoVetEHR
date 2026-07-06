#!/usr/bin/env node
/**
 * EchoVetEHR local-dev bootstrap.
 *
 * This script is intentionally outside openvpm/. It creates an OpenVPM API key
 * for local development because the raw key is only shown once by OpenVPM.
 *
 * Boundary note: this is an operational dev bootstrap, not an application
 * workflow. EchoVet runtime reads practice data through OpenVPM public REST
 * endpoints; it does not write client/patient/clinical records directly.
 */

import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const openvpmRoot = path.join(root, "openvpm");
const frontendEnvPath = path.join(root, "frontend", ".env.local");
const openvpmEnvPath = path.join(openvpmRoot, ".env");
const openvpmBaseUrl = process.env.OPENVPM_BASE_URL || "http://localhost:3000";
const openvpmDevEmail = process.env.OPENVPM_DEV_EMAIL || "admin@neighborhoodvet.example.com";
const openvpmDevPassword = process.env.OPENVPM_DEV_PASSWORD || "password123";

const requireFromOpenVpmWeb = createRequire(
  path.join(openvpmRoot, "apps", "web", "package.json")
);
const requireFromOpenVpmDb = createRequire(
  path.join(openvpmRoot, "packages", "db", "package.json")
);
const bcrypt = requireFromOpenVpmWeb("bcryptjs");
const postgres = requireFromOpenVpmDb("postgres");

function readEnvValue(contents, key) {
  const line = contents
    .split(/\r?\n/)
    .find((entry) => entry.trim().startsWith(`${key}=`));

  if (!line) return null;

  const raw = line.slice(line.indexOf("=") + 1).trim();
  return raw.replace(/^['"]|['"]$/g, "");
}

function upsertEnvValue(contents, key, value) {
  const escaped = value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
  const nextLine = `${key}="${escaped}"`;
  const pattern = new RegExp(`^${key}=.*$`, "m");

  if (pattern.test(contents)) {
    return contents.replace(pattern, nextLine);
  }

  return `${contents.replace(/\s*$/, "")}\n${nextLine}\n`;
}

function getSetCookies(headers) {
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const cookie = headers.get("set-cookie");
  return cookie ? [cookie] : [];
}

function toCookieHeader(setCookies) {
  return setCookies
    .map((cookie) => cookie.split(";")[0])
    .filter(Boolean)
    .join("; ");
}

function findSessionCookie(setCookies) {
  const cookie = setCookies
    .map((entry) => entry.split(";")[0])
    .find((entry) =>
      entry.startsWith("next-auth.session-token=") ||
      entry.startsWith("__Secure-next-auth.session-token=")
    );

  if (!cookie) {
    throw new Error("OpenVPM login did not return a NextAuth session cookie.");
  }

  return cookie;
}

async function createOpenVpmSessionCookie() {
  const csrfResponse = await fetch(`${openvpmBaseUrl}/api/auth/csrf`);
  if (!csrfResponse.ok) {
    throw new Error(`OpenVPM CSRF request failed with HTTP ${csrfResponse.status}`);
  }

  const csrfCookies = getSetCookies(csrfResponse.headers);
  const { csrfToken } = await csrfResponse.json();
  const body = new URLSearchParams({
    csrfToken,
    email: openvpmDevEmail,
    password: openvpmDevPassword,
    redirect: "false",
    json: "true",
  });

  const loginResponse = await fetch(`${openvpmBaseUrl}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: toCookieHeader(csrfCookies),
    },
    body,
    redirect: "manual",
  });

  if (!loginResponse.ok) {
    throw new Error(`OpenVPM login failed with HTTP ${loginResponse.status}`);
  }

  return findSessionCookie(getSetCookies(loginResponse.headers));
}

async function main() {
  const openvpmEnv = await readFile(openvpmEnvPath, "utf8");
  const databaseUrl = process.env.DATABASE_URL || readEnvValue(openvpmEnv, "DATABASE_URL");

  if (!databaseUrl) {
    throw new Error(`DATABASE_URL was not found in ${openvpmEnvPath}`);
  }

  const sql = postgres(databaseUrl, { prepare: false });

  try {
    const practices = await sql`
      select id, name
      from practices
      where deleted_at is null
      order by created_at asc
      limit 1
    `;

    const practice = practices[0];
    if (!practice) {
      throw new Error("No OpenVPM practice exists. Run `pnpm db:seed` in openvpm/ first.");
    }

    const raw = `ovpm_${randomBytes(24).toString("base64url")}`;
    const keyPrefix = raw.slice(0, 12);
    const keyHash = await bcrypt.hash(raw, 10);
    const scopes = ["clients:read", "patients:read"];
    const sessionCookie = await createOpenVpmSessionCookie();

    await sql`
      insert into api_keys (practice_id, key_prefix, key_hash, name, scopes)
      values (${practice.id}, ${keyPrefix}, ${keyHash}, 'EchoVetEHR local read key', ${JSON.stringify(scopes)}::jsonb)
    `;

    let frontendEnv = "";
    try {
      frontendEnv = await readFile(frontendEnvPath, "utf8");
    } catch {
      frontendEnv = "";
    }

    frontendEnv = upsertEnvValue(frontendEnv, "OPENVPM_BASE_URL", openvpmBaseUrl);
    frontendEnv = upsertEnvValue(frontendEnv, "OPENVPM_API_KEY", raw);
    frontendEnv = upsertEnvValue(frontendEnv, "OPENVPM_SESSION_COOKIE", sessionCookie);
    await writeFile(frontendEnvPath, frontendEnv, "utf8");

    console.log(`Created OpenVPM API key for ${practice.name}.`);
    console.log(`Scopes: ${scopes.join(", ")}`);
    console.log(`Created local OpenVPM session for ${openvpmDevEmail}.`);
    console.log(`Updated ${frontendEnvPath}`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
