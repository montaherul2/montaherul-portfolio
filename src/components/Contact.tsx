import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Check, Copy, Loader2, Mail, MapPin, Send } from "lucide-react";
import { FiGithub, FiLinkedin } from "react-icons/fi";
import { usePortfolio } from "../context/PortfolioContext";
import { scrollToTop } from "../lib/scroll";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const inputCls =
  "glass w-full rounded-2xl px-4 py-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-all focus:border-accent/60 focus:shadow-[0_0_18px_rgba(0,229,255,0.2)]";

export default function Contact() {
  const { data } = usePortfolio();
  const contact = data.contact;
  const headingWords = contact.footerHeading.trim().split(/\s+/);
  const headingAccent = headingWords.length > 2 ? headingWords.slice(-2).join(" ") : "";
  const headingMain = headingAccent ? headingWords.slice(0, -2).join(" ") : contact.footerHeading;
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = contact.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Errors = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Please enter a valid email address.";
    if (form.message.trim().length < 10) errs.message = "Please write at least a few words (10+ characters).";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setState("sending");
    const subject = encodeURIComponent(`Portfolio inquiry from ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`);
    window.setTimeout(() => {
      setState("sent");
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      window.setTimeout(() => setState("idle"), 4000);
    }, 700);
  }

  return (
    <section id="contact" className="relative scroll-mt-28 overflow-hidden px-5 py-28 sm:px-8">
      <div className="bg-grid absolute inset-0 rotate-180" aria-hidden="true" />
      <div
        className="absolute -bottom-48 left-1/2 h-[28rem] w-[44rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-mono text-xs tracking-[0.3em] text-accent uppercase"
        >
          07 — Contact
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-syne mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl"
        >
          {headingMain} {headingAccent && <span className="text-gradient">{headingAccent}</span>}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="mx-auto mt-6 max-w-xl leading-relaxed text-muted"
        >
          Have a role, a project, or just a question about secure, well-built web systems?
          My inbox is open — I usually reply fast.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={copyEmail}
            className="glass font-mono inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-slate-200 transition-all hover:border-accent/50 hover:shadow-[0_0_20px_rgba(0,229,255,0.25)]"
            aria-label={`Copy email ${contact.email}`}
          >
            <Mail size={15} className="text-accent" />
            {contact.email}
            {copied ? <Check size={15} className="text-live" /> : <Copy size={14} className="text-muted" />}
          </button>
          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-slate-200 transition-all hover:border-accent/50"
          >
            <FiGithub size={15} className="text-accent" /> GitHub
          </a>
          <a
            href={contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-slate-200 transition-all hover:border-accent/50"
          >
            <FiLinkedin size={15} className="text-accent" /> LinkedIn
          </a>
        </motion.div>

        {/* form */}
        <motion.form
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={onSubmit}
          noValidate
          className="glass spot-card mx-auto mt-12 max-w-2xl rounded-3xl p-6 text-left sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="font-mono mb-2 block text-[11px] tracking-wider text-muted uppercase">
                Your name
              </label>
              <input
                id="c-name"
                className={inputCls}
                placeholder="Jane Rahman"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="mt-1.5 text-xs text-rose-300">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="c-email" className="font-mono mb-2 block text-[11px] tracking-wider text-muted uppercase">
                Email
              </label>
              <input
                id="c-email"
                type="email"
                className={inputCls}
                placeholder="jane@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="mt-1.5 text-xs text-rose-300">{errors.email}</p>}
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="c-message" className="font-mono mb-2 block text-[11px] tracking-wider text-muted uppercase">
              Message
            </label>
            <textarea
              id="c-message"
              rows={4}
              className={`${inputCls} resize-none`}
              placeholder="Hi Montaherul, I’d like to talk about…"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              aria-invalid={!!errors.message}
            />
            {errors.message && <p className="mt-1.5 text-xs text-rose-300">{errors.message}</p>}
          </div>
          <button
            type="submit"
            disabled={state !== "idle"}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet-accent px-7 py-3.5 text-sm font-semibold text-[#050507] shadow-[0_0_26px_rgba(0,229,255,0.3)] transition-all hover:shadow-[0_0_40px_rgba(0,229,255,0.5)] disabled:opacity-70 sm:w-auto"
          >
            {state === "sending" ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Sending…
              </>
            ) : state === "sent" ? (
              <>
                <Check size={16} /> Message ready — check your mail app
              </>
            ) : (
              <>
                <Send size={16} /> Send Message
              </>
            )}
          </button>
          <p className="mt-3 text-[11px] text-muted/70">
            Opens your mail app addressed to {contact.email} — nothing is stored on this site.
          </p>
        </motion.form>
      </div>

      {/* footer */}
      <footer className="relative mx-auto mt-24 max-w-7xl border-t border-white/8 pt-8">
        <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <p className="font-display text-lg font-bold text-ink">
            MI<span className="text-accent">.</span>
            <span className="font-mono ml-3 align-middle text-[11px] font-normal text-muted">
              {contact.copyright}
            </span>
          </p>
          <div className="font-mono flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted">
            <a href={contact.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">
              GitHub
            </a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">
              LinkedIn
            </a>
            <a href={contact.website} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">
              {contact.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} className="text-accent" /> {data.about.location}
            </span>
          </div>
          <button
            onClick={scrollToTop}
            className="glass font-mono inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs text-slate-200 transition-all hover:border-accent/50 hover:text-accent"
            aria-label="Back to top"
          >
            Back to top <ArrowUp size={13} />
          </button>
        </div>
      </footer>

      {/* copied toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="glass-strong font-mono fixed bottom-6 left-1/2 z-[95] flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-sm text-live shadow-[0_0_30px_rgba(16,185,129,0.3)]"
            role="status"
          >
            <Check size={16} /> Copied! ✓
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
