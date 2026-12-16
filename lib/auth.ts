/**
 * The one admin login. The email and password are only in the environment; the database holds just a
 * hash of each sign-in, tied to the current password, so changing the password signs everyone out.
 */
import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, query } from "./db";

const COOKIE = "store_admin";
const DAYS = 7;
export const MIN_PASSWORD = 10;

const hash = (text: string) => createHash("sha256").update(text).digest();

function login() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), password = process.env.ADMIN_PASSWORD;
  return email && password && password.length >= MIN_PASSWORD ? { email, password } : null;
}
/** False while the login is missing or too short: then nobody can sign in. */
export const adminReady = () => login() !== null;

export function checkLogin(email: string, password: string) {
  const real = login();
  if (!real) return false;
  // Both are always compared, in constant time, so timing gives nothing away.
  const a = timingSafeEqual(hash(email.trim().toLowerCase()), hash(real.email));
  const b = timingSafeEqual(hash(password), hash(real.password));
  return a && b;
}

const loginCheck = (token: string) => {
  const real = login();
  return real && createHmac("sha256", token).update(`${real.email}\n${real.password}`).digest("hex");
};

export async function startSession() {
  const token = randomBytes(32).toString("base64url");
  await query("DELETE FROM admin_sessions WHERE expires_at < now()");
  await query("INSERT INTO admin_sessions (token_hash, login_check, expires_at) VALUES ($1, $2, now() + $3 * interval '1 day')", [hash(token).toString("hex"), loginCheck(token), DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM admin_sessions WHERE token_hash = $1", [hash(token).toString("hex")]);
  jar.delete(COOKIE);
}

export const isAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const row = await one<{ login_check: string }>("SELECT login_check FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()", [hash(token).toString("hex")]);
  return row !== null && row.login_check === loginCheck(token);
});

/** Every admin page and every admin action calls this first. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
