export type Status =
  | "applied"
  | "screening"
  | "tech"
  | "take_home"
  | "final"
  | "offer"
  | "rejected"
  | "ghosted"
  | "withdrawn";

export const STATUS_ORDER: Status[] = [
  "applied",
  "screening",
  "tech",
  "take_home",
  "final",
  "offer",
  "rejected",
  "ghosted",
  "withdrawn",
];

export const STATUS_LABEL: Record<Status, string> = {
  applied: "Applied",
  screening: "Screening",
  tech: "Technical",
  take_home: "Take-home",
  final: "Final",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
  withdrawn: "Withdrawn",
};

export type RemotePolicy = "remote" | "hybrid" | "onsite";

export const PLATFORMS = [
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
] as const;

export type Platform = (typeof PLATFORMS)[number];

export interface Application {
  id: string;
  created_at: string;
  updated_at: string;

  company: string;
  role: string;
  platform: Platform | null;
  job_url: string | null;
  cv_version: string | null;
  applied_date: string; // ISO date
  status: Status;

  required_stack: string[];
  seniority: string | null;
  match_score: number | null;
  red_flags: string | null;

  salary_min: number | null;
  salary_max: number | null;
  currency: string | null;
  remote_policy: RemotePolicy | null;
  timezone: string | null;
  remote_eu: boolean;

  notes: string | null;
  next_action: string | null;
  next_action_date: string | null;
}

export type ApplicationInput = Omit<
  Application,
  "id" | "created_at" | "updated_at"
>;
