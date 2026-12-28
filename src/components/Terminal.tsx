import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

interface Line {
  id: number;
  kind: "cmd" | "out" | "accent";
  text: string;
}

const WELCOME: Line[] = [
  { id: 0, kind: "accent", text: "montaherul@obsidian ~ — interactive shell" },
  { id: 1, kind: "out", text: "Type 'help' to see available commands." },
  { id: 2, kind: "out", text: "" },
];

const HELP = [
  "Available commands:",
  "  help       — list all available commands",
  "  about      — developer bio & education",
  "  skills     — grouped tech stack",
  "  projects   — flagship projects",
  "  contact    — email, GitHub, LinkedIn, website",
  "  github     — live GitHub repos & activity summary",
  "  clear      — clear terminal output",
  "  admin      — open the admin panel (/admin)",
];

let nextId = 3;
function makeLine(kind: Line["kind"], text: string): Line {
  return { id: nextId++, kind, text };
}

export default function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = usePortfolio();
  const navigate = useNavigate();
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const queueRef = useRef<string[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // typewriter: reveal queued output lines one at a time
  useEffect(() => {
    if (timerRef.current) return;
    if (queueRef.current.length === 0) return;
    timerRef.current = window.setInterval(() => {
      const next = queueRef.current.shift();
      if (next === undefined) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        return;
      }
      setLines((prev) => [...prev, makeLine("out", next)]);
    }, 60);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [lines.length]);

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    setLines((prev) => [...prev, makeLine("cmd", `montaherul@obsidian ~ % ${raw.trim()}`)]);
    setHistory((h) => [raw.trim(), ...h]);
    setHistIdx(-1);

    if (cmd === "clear") {
      queueRef.current = [];
      setLines([]);
      return;
    }
    let out: string[];
    switch (cmd) {
      case "":
        return;
      case "help":
        out = HELP;
        break;
      case "about":
        out = [
          `${data.hero.name} — ${data.about.title}, ${data.about.location}.`,
          data.about.bio,
          data.about.bioSecondary,
        ];
        break;
      case "skills":
        out = data.skills.map((c) => `${c.name.padEnd(18)}${c.skills.join(", ")}`);
        break;
      case "projects": {
        const flagship = data.projects.filter((p) => p.flagship);
        const list = flagship.length > 0 ? flagship : data.projects.slice(0, 4);
        out = list.flatMap((p) => [
          `▸ ${p.title} — ${p.kind.replace("Flagship — ", "")}`,
          `  ${p.summary}`,
        ]);
        break;
      }
      case "contact":
        out = [
          `email     ${data.contact.email}`,
          `github    ${data.contact.github.replace(/^https?:\/\//, "").replace(/\/$/, "")}`,
          `linkedin  ${data.contact.linkedin.replace(/^https?:\/\//, "").replace(/\/$/, "")}`,
          `website   ${data.contact.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}`,
          `location  ${data.about.location}`,
        ];
        break;
      case "github": {
        let linesOut: string[] = [`github.com/montaherul — scroll to the GitHub section for all public repos + activity.`];
        try {
          const raw = localStorage.getItem("github_data_v1");
          if (raw) {
            const cached = JSON.parse(raw) as {
              repos?: { name: string; language: string | null; stargazers_count: number }[];
            };
            const repos = cached.repos ?? [];
            if (repos.length > 0) {
              linesOut = [
                `${repos.length} public repositories (cached from the GitHub API):`,
                ...repos.slice(0, 6).map(
                  (r) => `  ▸ ${r.name} — ${r.language ?? "—"} · ★ ${r.stargazers_count}`,
                ),
                `  …and ${Math.max(0, repos.length - 6)} more in the GitHub section below.`,
              ];
            }
          }
        } catch {
          /* fall through to the generic line */
        }
        out = linesOut;
        break;
      }
      case "admin":
        out = ["Opening admin panel at /admin …"];
        window.setTimeout(() => {
          onClose();
          navigate("/admin");
        }, 800);
        break;
      default:
        out = [`command not found: ${cmd}`, "Type 'help' to see available commands."];
    }
    queueRef.current = [...queueRef.current, ...out, ""];
    // kick the typewriter if idle
    if (!timerRef.current) {
      timerRef.current = window.setInterval(() => {
        const next = queueRef.current.shift();
        if (next === undefined) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = null;
          return;
        }
        setLines((prev) => [...prev, makeLine("out", next)]);
      }, 60);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const idx = Math.min(histIdx + 1, history.length - 1);
      if (history[idx] !== undefined) {
        setHistIdx(idx);
        setValue(history[idx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const idx = histIdx - 1;
      setHistIdx(idx);
      setValue(idx >= 0 ? history[idx] : "");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Interactive terminal"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong flex h-[min(560px,88vh)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-[0_0_80px_rgba(0,229,255,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3.5">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-live" />
              <span className="font-mono ml-2 text-xs text-muted">montaherul@obsidian — zsh</span>
              <button
                onClick={onClose}
                className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-ink"
                aria-label="Close terminal"
              >
                <X size={16} />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="font-mono min-h-0 flex-1 cursor-text overflow-y-auto px-5 py-4 text-[13px] leading-relaxed"
              onClick={() => inputRef.current?.focus()}
            >
              {lines.map((l) => (
                <p
                  key={l.id}
                  className={
                    l.kind === "cmd"
                      ? "text-accent"
                      : l.kind === "accent"
                        ? "text-violet-300"
                        : "whitespace-pre-wrap text-slate-300"
                  }
                >
                  {l.text || "\u00A0"}
                </p>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(value);
                  setValue("");
                }}
                className="mt-1 flex items-center"
              >
                <span className="shrink-0 text-accent">montaherul@obsidian ~ %&nbsp;</span>
                <span className="relative flex-1">
                  <input
                    ref={inputRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="font-mono w-full bg-transparent text-slate-100 outline-none"
                    aria-label="Terminal command input"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  <span className="caret-blink pointer-events-none absolute top-0 -left-0.5 hidden" />
                </span>
                <span className="caret-blink -ml-1 inline-block h-4 w-[7px] shrink-0 bg-accent" aria-hidden="true" />
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
