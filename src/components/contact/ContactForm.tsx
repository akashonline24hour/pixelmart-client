"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "react-toastify";
import { CONTACT, SITE_NAME } from "@/lib/constants";
import { EMAIL_PATTERN } from "@/lib/validators";

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function validate(): string | null {
    if (name.trim().length < 2 || name.trim().length > 60)
      return "Name must be 2 to 60 characters";
    if (!EMAIL_PATTERN.test(email.trim()))
      return "Please enter a valid email address";
    if (subject.trim().length < 3 || subject.trim().length > 100)
      return "Subject must be 3 to 100 characters";
    if (message.trim().length < 10 || message.trim().length > 1000)
      return "Message must be 10 to 1000 characters";
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }

    // Opens the visitor's email app with the message already written
    const mailSubject = encodeURIComponent(`[${SITE_NAME}] ${subject.trim()}`);
    const mailBody = encodeURIComponent(
      `${message.trim()}\n\n${name.trim()} (${email.trim()})`,
    );

    toast.success(
      "Your message is ready. Your email app will open so you can send it.",
    );
    window.location.href = `mailto:${CONTACT.email}?subject=${mailSubject}&body=${mailBody}`;

    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={labelClass}>Your name</span>
          <input
            className="input w-full"
            placeholder="Your full name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <span className={labelClass}>Email address</span>
          <input
            type="email"
            className="input w-full"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </div>

      <div>
        <span className={labelClass}>Subject</span>
        <input
          className="input w-full"
          placeholder="What is this about?"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />
      </div>

      <div>
        <span className={labelClass}>Message</span>
        <textarea
          className="textarea h-40 w-full"
          maxLength={1000}
          placeholder="Tell us how we can help"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <p className="mt-1 text-right text-xs text-base-content/60">
          {message.length}/1000
        </p>
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto">
        <Send size={16} /> Send message
      </button>
    </form>
  );
}
