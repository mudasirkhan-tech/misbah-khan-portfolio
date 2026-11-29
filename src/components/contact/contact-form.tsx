"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import {
  contactFieldsSchema,
  toFieldErrors,
  type ContactFields,
  type FieldErrors,
} from "@/lib/validation/contact";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";

const initial: ContactFields = { name: "", email: "", message: "" };

const inputClass = (invalid: boolean) =>
  cn(
    "mt-2 block w-full rounded-xl border bg-ink/70 px-4 py-3 text-base text-fg placeholder:text-muted/70",
    "transition duration-200 focus:outline-none focus:ring-2",
    invalid ? "border-red-400/70 focus:ring-red-400/40" : "border-line focus:border-ruby focus:ring-ruby/30",
  );

export function ContactForm() {
  const [values, setValues] = useState<ContactFields>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const shownAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  function onChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name as keyof ContactFields]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return; // block duplicate submissions

    const check = contactFieldsSchema.safeParse(values);
    if (!check.success) {
      setErrors(toFieldErrors(check.error));
      setStatus("idle");
      const first = Object.keys(toFieldErrors(check.error))[0];
      if (first) document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setStatus("submitting");
    setErrors({});
    setServerMessage("");

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...check.data,
          website: String(form.get("website") ?? ""),
          elapsedMs: Date.now() - shownAt.current,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string; fieldErrors?: FieldErrors }
        | null;

      if (res.ok && data?.ok) {
        setValues(initial);
        setStatus("success");
        return;
      }
      if (data?.fieldErrors) setErrors(data.fieldErrors);
      setServerMessage(data?.error ?? "Your message could not be sent. Please try again.");
      setStatus("error");
    } catch {
      setServerMessage("Could not reach the server. Check your connection and try again.");
      setStatus("error");
    }
  }

  useEffect(() => {
    if (status === "error" || status === "success") summaryRef.current?.focus();
  }, [status]);

  const busy = status === "submitting";

  return (
    <form
      id="contact-form"
      onSubmit={onSubmit}
      noValidate
      aria-busy={busy}
      className="relative scroll-mt-24 rounded-2xl border border-white/10 bg-card/70 p-6 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] backdrop-blur-md sm:p-8"
    >
      <h3 className="font-display text-xl font-semibold">Send a message</h3>

      <div ref={summaryRef} tabIndex={-1} className="focus:outline-none" role="status" aria-live="polite">
        <AnimatePresence mode="wait">
          {status === "success" && (
            <motion.p
              key="ok"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200"
            >
              <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
              Thank you. Your message was sent and saved. I will get back to you.
            </motion.p>
          )}
          {status === "error" && (
            <motion.p
              key="err"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200"
            >
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {serverMessage}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={onChange}
          disabled={busy}
          maxLength={100}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={inputClass(Boolean(errors.name))}
        />
        {errors.name && (
          <p id="contact-name-error" className="mt-1.5 text-sm text-red-300">
            {errors.name}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor="contact-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={onChange}
          disabled={busy}
          maxLength={254}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={inputClass(Boolean(errors.email))}
        />
        {errors.email && (
          <p id="contact-email-error" className="mt-1.5 text-sm text-red-300">
            {errors.email}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor="contact-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={onChange}
          disabled={busy}
          maxLength={5000}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-count"}
          className={cn(inputClass(Boolean(errors.message)), "resize-y")}
        />
        <div className="mt-1.5 flex justify-between gap-4 text-sm">
          {errors.message ? (
            <p id="contact-message-error" className="text-red-300">
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <span id="contact-message-count" className="text-muted">
            {values.message.length} / 5000
          </span>
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive tech. Bots tend to fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <button type="submit" disabled={busy} className={buttonStyles("primary", "mt-6 w-full")}>
        {busy ? (
          <>
            <Loader2 aria-hidden className="size-4 animate-spin" />
            Sending…
          </>
        ) : (
          "Send message"
        )}
      </button>
    </form>
  );
}
