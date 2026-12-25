"use client";

import { useState, type FormEvent } from "react";

const SUPPORT_EMAIL = "support@toolconv.com";

const TOPICS = [
  "Bug report",
  "Correction or feedback",
  "Tool suggestion",
  "Privacy request",
  "Partnership or media",
  "Other",
];

// 纯客户端联系表单：/api/* 非白名单会被 Worker 410，因此提交时仅构造 mailto 并交给本机邮件客户端。
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [page, setPage] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `[${topic}] toolconv contact${name.trim() ? ` from ${name.trim()}` : ""}`;
    const body = [
      `Name: ${name.trim() || "(not provided)"}`,
      `Reply-to email: ${email.trim()}`,
      `Topic: ${topic}`,
      `Page or tool URL: ${page.trim() || "(not provided)"}`,
      "",
      message.trim(),
    ].join("\n");
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("Opening your email app with the message prefilled. Press Send there to deliver it; nothing is sent until you do.");
    window.location.href = mailto;
  }

  const inputClass =
    "mt-1 min-h-11 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <section className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-5" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="text-xl font-black text-slate-950">
        Send a message from this page
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        This form runs entirely in your browser. Submitting opens your default mail app with a message addressed to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2">
          {SUPPORT_EMAIL}
        </a>
        . No data is sent to or stored on a toolconv server.
      </p>

      <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-slate-700" htmlFor="contact-name">
          Your name (optional)
          <input
            id="contact-name"
            name="name"
            className={inputClass}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold text-slate-700" htmlFor="contact-email">
          Your email address
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            className={inputClass}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold text-slate-700" htmlFor="contact-topic">
          Topic
          <select
            id="contact-topic"
            name="topic"
            className={inputClass}
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700" htmlFor="contact-page">
          Page or tool URL (optional)
          <input
            id="contact-page"
            name="page"
            className={inputClass}
            placeholder="/tools/compress-pdf/"
            value={page}
            onChange={(event) => setPage(event.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold text-slate-700 md:col-span-2" htmlFor="contact-message">
          Message
          <textarea
            id="contact-message"
            name="message"
            required
            rows={7}
            className={inputClass}
            placeholder="Describe the tool, steps to reproduce, file type and size, and what you expected. Do not paste confidential file contents."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
          >
            Open prefilled email
          </button>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            We aim to reply within two to three business days. If your device has no mail app configured, write to{" "}
            {SUPPORT_EMAIL} from any email client.
          </p>
          {status ? (
            <p className="mt-3 rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-900" role="status">
              {status}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
