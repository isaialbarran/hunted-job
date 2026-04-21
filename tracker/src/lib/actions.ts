"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabase } from "./supabase";
import type { Application, ApplicationInput, Status } from "./types";
import { STATUS_ORDER } from "./types";

const PLATFORM_SET = new Set([
  "linkedin",
  "wellfound",
  "otta",
  "welcometothejungle",
  "indeed",
  "remoteok",
  "weworkremotely",
  "hnwhoishiring",
  "referral",
  "direct",
  "outreach",
  "recruiter",
  "other",
]);

const REMOTE_POLICY_SET = new Set(["remote", "hybrid", "onsite"]);
const STATUS_SET = new Set<string>(STATUS_ORDER);

function validStatus(v: string | null): Status {
  if (v && STATUS_SET.has(v)) return v as Status;
  return "applied";
}

function str(fd: FormData, k: string): string | null {
  const v = fd.get(k);
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s.length === 0 ? null : s;
}

function num(fd: FormData, k: string): number | null {
  const s = str(fd, k);
  if (s === null) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function bool(fd: FormData, k: string): boolean {
  return fd.get(k) === "on" || fd.get(k) === "true";
}

function csvArray(fd: FormData, k: string): string[] {
  const s = str(fd, k);
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

function fromForm(fd: FormData): ApplicationInput {
  const company = str(fd, "company");
  const role = str(fd, "role");
  if (!company) throw new Error("Company is required");
  if (!role) throw new Error("Role is required");

  const match = num(fd, "match_score");

  const rawPlatform = str(fd, "platform");
  const platform =
    rawPlatform && PLATFORM_SET.has(rawPlatform)
      ? (rawPlatform as ApplicationInput["platform"])
      : null;

  const rawRemote = str(fd, "remote_policy");
  const remote_policy =
    rawRemote && REMOTE_POLICY_SET.has(rawRemote)
      ? (rawRemote as ApplicationInput["remote_policy"])
      : null;

  return {
    company,
    role,
    platform,
    job_url: str(fd, "job_url"),
    cv_version: str(fd, "cv_version"),
    applied_date:
      str(fd, "applied_date") ?? new Date().toISOString().slice(0, 10),
    status: validStatus(str(fd, "status")),

    required_stack: csvArray(fd, "required_stack"),
    seniority: str(fd, "seniority"),
    match_score:
      match === null ? null : Math.max(0, Math.min(10, Math.round(match))),
    red_flags: str(fd, "red_flags"),

    salary_min: num(fd, "salary_min"),
    salary_max: num(fd, "salary_max"),
    currency: str(fd, "currency") ?? "EUR",
    remote_policy,
    timezone: str(fd, "timezone"),
    remote_eu: bool(fd, "remote_eu"),

    notes: str(fd, "notes"),
    next_action: str(fd, "next_action"),
    next_action_date: str(fd, "next_action_date"),
  };
}

export async function listApplications(): Promise<Application[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("applications")
    .select("*")
    .order("applied_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Application[];
}

export async function getApplication(id: string): Promise<Application | null> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Application) ?? null;
}

export async function createApplication(fd: FormData) {
  const input = fromForm(fd);
  const sb = getSupabase();
  const { error } = await sb.from("applications").insert(input);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/applications");
  redirect("/applications");
}

export async function updateApplication(id: string, fd: FormData) {
  const input = fromForm(fd);
  const sb = getSupabase();
  const { error } = await sb.from("applications").update(input).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
  redirect("/applications");
}

export async function updateStatus(id: string, status: string) {
  const next = validStatus(status);
  const sb = getSupabase();
  const { error } = await sb
    .from("applications")
    .update({ status: next })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/applications");
}

export async function deleteApplication(id: string) {
  const sb = getSupabase();
  const { error } = await sb.from("applications").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/applications");
  redirect("/applications");
}
