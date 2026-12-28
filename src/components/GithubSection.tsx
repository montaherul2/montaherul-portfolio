import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Eye,
  Flag,
  GitBranch,
  GitFork,
  GitPullRequest,
  Link2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { FiGithub } from "react-icons/fi";
import SpotCard from "./SpotCard";
import SectionHeading from "./SectionHeading";
import { usePortfolio } from "../context/PortfolioContext";

const USERNAME = "montaherul";
const CACHE_KEY = "github_data_v1";
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

interface GHProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  location: string | null;
  blog: string | null;
  created_at: string;
}

interface GHRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  topics: string[];
  updated_at: string;
  fork: boolean;
  archived: boolean;
}

interface GHEvent {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string; url: string };
  payload?: {
    action?: string;
    ref?: string | null;
    ref_type?: string;
    commits?: unknown[];
    forkee?: { full_name: string };
    pull_request?: { title: string; html_url?: string };
    issue?: { title: string; html_url?: string };
  };
}

interface GHCache {
  fetchedAt: number;
  profile: GHProfile;
  repos: GHRepo[];
  events: GHEvent[];
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#663399",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
  PHP: "#4F5D95",
  Ruby: "#701516",
  Shell: "#89e051",
  Dart: "#00B4AB",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Jupyter: "#DA5B0B",
};

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function loadCache(): GHCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GHCache;
    return parsed && parsed.profile && Array.isArray(parsed.repos) ? parsed : null;
  } catch {
    return null;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

function eventText(ev: GHEvent): { icon: typeof GitBranch; text: string; href?: string } {
  const repo = ev.repo.name;
  const repoUrl = `https://github.com/${repo}`;
  const p = ev.payload ?? {};
  switch (ev.type) {
    case "PushEvent": {
      const n = Array.isArray(p.commits) ? p.commits.length : 0;
      return {
        icon: GitBranch,
        href: repoUrl,
        text: `Pushed ${n > 0 ? `${n} commit${n === 1 ? "" : "s"} ` : ""}to ${p.ref ? p.ref.replace("refs/heads/", "") : "a branch"} in ${repo}`,
      };
    }
    case "CreateEvent":
      return {
        icon: Plus,
        href: repoUrl,
        text: p.ref_type === "repository" ? `Created repository ${repo}` : `Created ${p.ref_type ?? "branch"} ${p.ref ?? ""} in ${repo}`.trim(),
      };
    case "ForkEvent":
      return { icon: GitFork, href: p.forkee?.full_name ? `https://github.com/${p.forkee.full_name}` : repoUrl, text: `Forked ${repo}` };
    case "WatchEvent":
      return { icon: Star, href: repoUrl, text: `Starred ${repo}` };
    case "PullRequestEvent":
      return {
        icon: GitPullRequest,
        href: p.pull_request?.html_url ?? repoUrl,
        text: `${p.action === "closed" ? "Closed" : "Opened"} a pull request in ${repo}${p.pull_request?.title ? `: “${p.pull_request.title}”` : ""}`,
      };
    case "IssuesEvent":
      return {
        icon: CircleDot,
        href: p.issue?.html_url ?? repoUrl,
        text: `${p.action === "closed" ? "Closed" : "Opened"} an issue in ${repo}${p.issue?.title ? `: “${p.issue.title}”` : ""}`,
      };
    case "DeleteEvent":
      return { icon: Trash2, href: repoUrl, text: `Deleted ${p.ref_type ?? "ref"} ${p.ref ?? ""} in ${repo}`.trim() };
    case "ReleaseEvent":
      return { icon: Flag, href: repoUrl, text: `Published a release in ${repo}` };
    case "MemberEvent":
      return { icon: Users, href: repoUrl, text: `Joined ${repo} as a collaborator` };
    default:
      return { icon: Eye, href: repoUrl, text: `Activity in ${repo}` };
  }
}

type SortMode = "updated" | "stars" | "forks" | "name";

export default function GithubSection() {
  const { data } = usePortfolio();
  const [cache, setCache] = useState<GHCache | null>(() => loadCache());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(() => loadCache() === null);
  const [nonce, setNonce] = useState(0);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<string>("All");
  const [sort, setSort] = useState<SortMode>("updated");
  const [expanded, setExpanded] = useState(false); // false = top 6 only, true = see all

  useEffect(() => {
    const cached = loadCache();
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL && nonce === 0) return;
    let cancelled = false;
    if (!cached) setLoading(true);
    (async () => {
      try {
        const [profileRes, reposRes, eventsRes] = await Promise.allSettled([
          fetchJson<GHProfile>(`https://api.github.com/users/${USERNAME}`),
          fetchJson<GHRepo[]>(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated&type=owner`),
          fetchJson<GHEvent[]>(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`),
        ]);
        if (cancelled) return;
        if (profileRes.status !== "fulfilled" || reposRes.status !== "fulfilled") {
          throw new Error("GitHub API unavailable (rate limit may apply).");
        }
        const next: GHCache = {
          fetchedAt: Date.now(),
          profile: profileRes.value,
          repos: reposRes.value,
          events: eventsRes.status === "fulfilled" ? eventsRes.value : [],
        };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(next));
        } catch {
          /* private-mode storage errors are fine */
        }
        setCache(next);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load GitHub data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [nonce]);

  const languages = useMemo(() => {
    if (!cache) return [];
    const counts = new Map<string, number>();
    for (const r of cache.repos) {
      const lang = r.language ?? "Other";
      counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [cache]);

  const allFilteredRepos = useMemo(() => {
    if (!cache) return [];
    const q = query.trim().toLowerCase();
    let list = cache.repos.filter((r) => {
      const langOk = language === "All" || (r.language ?? "Other") === language;
      const queryOk =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q) ||
        r.topics.some((t) => t.toLowerCase().includes(q));
      return langOk && queryOk;
    });
    list = [...list].sort((a, b) => {
      if (sort === "stars") return b.stargazers_count - a.stargazers_count;
      if (sort === "forks") return b.forks_count - a.forks_count;
      if (sort === "name") return a.name.localeCompare(b.name);
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    return list;
  }, [cache, query, language, sort]);

  // Top 6 by default; "See all" expands to the full filtered list
  const visibleRepos = expanded ? allFilteredRepos : allFilteredRepos.slice(0, 6);

  // Public activity, strictly newest → oldest (GitHub timeline order)
  const sortedEvents = useMemo(() => {
    if (!cache) return [];
    return [...cache.events].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [cache]);

  const eventGroups = useMemo(() => {
    const groups: { label: string; items: GHEvent[] }[] = [];
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const fmt = (d: Date) => d.toDateString();
    for (const ev of sortedEvents) {
      const d = new Date(ev.created_at);
      const label =
        fmt(d) === fmt(today)
          ? "Today"
          : fmt(d) === fmt(yesterday)
            ? "Yesterday"
            : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
      const last = groups[groups.length - 1];
      if (last && last.label === label) last.items.push(ev);
      else groups.push({ label, items: [ev] });
    }
    return groups;
  }, [sortedEvents]);

  const totalStars = useMemo(() => (cache ? cache.repos.reduce((n, r) => n + r.stargazers_count, 0) : 0), [cache]);
  const profile = cache?.profile;

  return (
    <section id="github" className="relative mx-auto max-w-7xl scroll-mt-28 px-5 py-28 sm:px-8">
      <div className="absolute top-1/4 -right-32 h-96 w-96 rounded-full bg-accent/8 blur-[130px]" aria-hidden="true" />
      <div className="relative">
        <SectionHeading
          index="03"
          eyebrow="GitHub — Live from the API"
          title="Every project, straight from GitHub."
          description="All public repositories and recent public activity fetched live from github.com/montaherul — search, filter by language, or sort. No stale screenshots, always current."
        />

        {loading && !cache && (
          <div className="glass animate-pulse rounded-3xl p-8" aria-label="Loading GitHub data">
            <div className="flex items-center gap-5">
              <div className="h-20 w-20 rounded-full bg-white/8" />
              <div className="flex-1 space-y-3">
                <div className="h-5 w-48 rounded bg-white/8" />
                <div className="h-4 w-72 max-w-full rounded bg-white/6" />
              </div>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-40 rounded-2xl bg-white/5" />
              ))}
            </div>
          </div>
        )}

        {error && !cache && (
          <div className="glass rounded-3xl p-8 text-center">
            <FiGithub size={36} className="mx-auto text-accent" />
            <h3 className="font-display mt-4 text-xl font-bold text-ink">Couldn’t load GitHub data</h3>
            <p className="mt-2 text-sm text-muted">
              {error} GitHub’s unauthenticated API allows 60 requests/hour per visitor — please retry in a bit, or browse the profile directly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setNonce((n) => n + 1)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet-accent px-5 py-2.5 text-sm font-semibold text-[#050507]"
              >
                <RefreshCw size={14} /> Retry
              </button>
              <a
                href={`https://github.com/${USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm text-ink transition-colors hover:border-accent/50"
              >
                <FiGithub size={15} className="text-accent" /> github.com/{USERNAME}
              </a>
            </div>
          </div>
        )}

        {cache && profile && (
          <>
            {/* ---------- profile card ---------- */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotCard className="p-6 sm:p-8" tilt={false}>
                <div className="flex flex-col gap-6 md:flex-row md:items-center">
                  <img
                    src={profile.avatar_url}
                    alt={`${profile.login} GitHub avatar`}
                    className="h-24 w-24 shrink-0 rounded-full border-2 border-accent/40 shadow-[0_0_28px_rgba(0,229,255,0.25)]"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-2xl font-bold text-ink">{profile.name ?? profile.login}</h3>
                      <span className="font-mono text-sm text-accent">@{profile.login}</span>
                      <a
                        href={profile.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass font-mono inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        <FiGithub size={13} /> View on GitHub <ArrowUpRight size={12} />
                      </a>
                    </div>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">
                      {profile.bio ?? `${data.about.title} · ${data.about.location}`}
                    </p>
                    <div className="font-mono mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] text-muted">
                      {profile.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={12} className="text-accent" /> {profile.location}
                        </span>
                      )}
                      {profile.blog && (
                        <a
                          href={profile.blog.startsWith("http") ? profile.blog : `https://${profile.blog}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                        >
                          <Link2 size={12} className="text-accent" /> {profile.blog.replace(/^https?:\/\//, "")}
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-violet-300" /> Joined{" "}
                        {new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/8 pt-6 sm:grid-cols-4">
                  {[
                    { icon: BookOpen, value: profile.public_repos, label: "Public repositories" },
                    { icon: Star, value: totalStars, label: "Stars earned" },
                    { icon: Users, value: profile.followers, label: "Followers" },
                    { icon: Users, value: profile.following, label: "Following" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3.5 text-center">
                      <p className="font-display flex items-center justify-center gap-1.5 text-xl font-bold text-ink">
                        <s.icon size={15} className="text-accent" /> {s.value}
                      </p>
                      <p className="font-mono mt-1 text-[10px] tracking-wider text-muted uppercase">{s.label}</p>
                    </div>
                  ))}
                </div>
              </SpotCard>
            </motion.div>

            {/* ---------- search / filter / sort ---------- */}
            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
              <label className="glass flex flex-1 items-center gap-2.5 rounded-full px-4 py-2.5">
                <Search size={16} className="shrink-0 text-muted" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setExpanded(false);
                  }}
                  placeholder="Search all repositories…"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/60"
                  aria-label="Search repositories"
                />
              </label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortMode);
                  setExpanded(false);
                }}
                className="glass font-mono rounded-full px-4 py-2.5 text-xs text-muted outline-none [&>option]:bg-[#0a0a10]"
                aria-label="Sort repositories"
              >
                <option value="updated">Recently updated</option>
                <option value="stars">Most stars</option>
                <option value="forks">Most forks</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {["All", ...languages].map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    setExpanded(false);
                  }}
                  aria-pressed={language === lang}
                  className={`font-mono rounded-full px-4 py-2 text-[11px] transition-all ${
                    language === lang
                      ? "bg-gradient-to-r from-accent to-violet-accent font-bold text-[#050507]"
                      : "glass text-muted hover:border-accent/40 hover:text-ink"
                  }`}
                >
                  {lang === "All" ? `All (${cache.repos.length})` : lang}
                </button>
              ))}
            </div>

            <p className="font-mono mt-6 text-xs text-muted" role="status">
              Showing {visibleRepos.length} of {allFilteredRepos.length} matching repositories
              {allFilteredRepos.length !== cache.repos.length && ` · ${cache.repos.length} public in total`}
            </p>

            {/* ---------- repo grid ---------- */}
            <motion.div layout className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visibleRepos.map((r) => (
                  <motion.div
                    key={r.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35 }}
                  >
                    <SpotCard className="flex h-full flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={r.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono min-w-0 truncate text-sm font-bold text-accent transition-colors hover:text-cyan-200"
                          title={r.full_name}
                        >
                          {r.name}
                        </a>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {r.fork && (
                            <span className="font-mono rounded-full border border-white/12 px-2 py-0.5 text-[9px] tracking-wider text-muted uppercase">
                              Fork
                            </span>
                          )}
                          {r.archived && (
                            <span className="font-mono rounded-full border border-rose-400/40 bg-rose-500/10 px-2 py-0.5 text-[9px] tracking-wider text-rose-200 uppercase">
                              Archived
                            </span>
                          )}
                          <a
                            href={r.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted transition-colors hover:text-accent"
                            aria-label={`Open ${r.name} on GitHub`}
                          >
                            <ArrowUpRight size={16} />
                          </a>
                        </div>
                      </div>

                      <p className="mt-2.5 line-clamp-3 min-h-[3.75rem] flex-1 text-sm leading-relaxed text-muted">
                        {r.description ?? "No description provided yet."}
                      </p>

                      {r.topics.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {r.topics.slice(0, 3).map((t) => (
                            <span key={t} className="font-mono rounded-md border border-violet-accent/30 bg-violet-accent/10 px-2 py-0.5 text-[10px] text-violet-200">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="font-mono mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/8 pt-3.5 text-[11px] text-muted">
                        {r.language && (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ background: LANGUAGE_COLORS[r.language] ?? "#94a3b8" }}
                              aria-hidden="true"
                            />
                            {r.language}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Star size={12} className="text-amber-300" /> {r.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork size={12} className="text-violet-300" /> {r.forks_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CircleDot size={12} /> {r.open_issues_count}
                        </span>
                        <span className="ml-auto">Updated {timeAgo(r.updated_at)}</span>
                      </div>

                      {r.homepage && (
                        <a
                          href={r.homepage.startsWith("http") ? r.homepage : `https://${r.homepage}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono mt-3 inline-flex items-center gap-1.5 text-[11px] text-accent transition-colors hover:text-cyan-200"
                        >
                          <Link2 size={11} /> Live demo / homepage
                        </a>
                      )}
                    </SpotCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {allFilteredRepos.length > 6 && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setExpanded((v) => !v)}
                  className="glass font-mono inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs tracking-wide text-accent transition-all hover:border-accent/60 hover:shadow-[0_0_24px_rgba(0,229,255,0.25)]"
                  aria-expanded={expanded}
                >
                  {expanded ? (
                    <>
                      Show less <ChevronUp size={15} />
                    </>
                  ) : (
                    <>
                      See all {allFilteredRepos.length} repositories <ChevronDown size={15} />
                    </>
                  )}
                </button>
              </div>
            )}

            {visibleRepos.length === 0 && (
              <div className="glass mt-4 rounded-3xl p-10 text-center">
                <Search size={24} className="mx-auto text-muted" />
                <p className="mt-3 text-sm text-muted">
                  No repositories match “{query}”{language !== "All" && ` in ${language}`}. Try a different search.
                </p>
              </div>
            )}

            {/* ---------- public activity ---------- */}
            {sortedEvents.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="mt-12"
              >
                <SpotCard className="p-6 sm:p-8" tilt={false}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display flex items-center gap-2.5 text-xl font-bold text-ink">
                      <GitBranch size={20} className="text-accent" /> Recent public activity
                    </h3>
                    <span className="font-mono text-[10px] text-muted/70">via the GitHub Events API · updated {timeAgo(new Date(cache.fetchedAt).toISOString())}</span>
                  </div>
                  {/* chronological timeline — newest first, grouped by day (GitHub order) */}
                  <div className="relative mt-8">
                    <div
                      className="absolute top-1 bottom-1 left-[17px] w-px bg-gradient-to-b from-accent/60 via-violet-accent/40 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="space-y-7">
                      {eventGroups.slice(0, 6).map((group) => (
                        <div key={group.label}>
                          <p className="font-mono mb-3 pl-12 text-[11px] font-bold tracking-[0.2em] text-accent uppercase">
                            {group.label}
                          </p>
                          <ul className="space-y-4">
                            {group.items.map((ev) => {
                              const item = eventText(ev);
                              const Icon = item.icon;
                              return (
                                <motion.li
                                  key={ev.id}
                                  initial={{ opacity: 0, x: -12 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true, margin: "-40px" }}
                                  transition={{ duration: 0.4 }}
                                  className="relative flex items-start gap-3.5 pl-0"
                                >
                                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-[#0a0a10] text-accent shadow-[0_0_14px_rgba(0,229,255,0.15)]">
                                    <Icon size={15} />
                                  </span>
                                  <div className="min-w-0 flex-1 pt-1">
                                    {item.href ? (
                                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-300 transition-colors hover:text-accent">
                                        {item.text}
                                      </a>
                                    ) : (
                                      <p className="text-sm text-slate-300">{item.text}</p>
                                    )}
                                    <p className="font-mono mt-0.5 text-[10px] text-muted/70">
                                      {new Date(ev.created_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {timeAgo(ev.created_at)}
                                    </p>
                                  </div>
                                </motion.li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 border-t border-white/6 pt-4 text-[11px] leading-relaxed text-muted/70">
                    Only public activity can be shown here: GitHub exposes private repositories and events only to the
                    account owner via an authenticated token, and tokens must never be embedded in a public static
                    site. Everything public — all {cache.repos.length} repositories above — is included.
                  </p>
                </SpotCard>
              </motion.div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
