import {useEffect, useState, type FormEvent} from 'react';
import {Check, CheckCircle2, Copy, Mail, Send, X} from 'lucide-react';
import {PORTFOLIO_TEXT, type StoryMedia} from '../data/portfolioContent';

export function CopyEmailButton({email}: {email: string}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      className="inline-flex items-center gap-1.5 border border-paper/25 px-3 py-1.5 text-xs font-medium text-paper/85 whitespace-nowrap shrink-0 transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-amber-bright" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy Email</span>
        </>
      )}
    </button>
  );
}

interface ImageLightboxProps {
  media: StoryMedia | null;
  onClose: () => void;
}

export function ImageLightbox({media, onClose}: ImageLightboxProps) {
  useEffect(() => {
    if (!media) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [media, onClose]);

  if (!media) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={media.chapterLabel}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden bg-ink border border-rule-dark"
      >
        <div className="flex items-center justify-between gap-4 border-b border-rule-dark px-5 py-3.5">
          <p className="font-mono text-xs tracking-wide text-amber-bright truncate">
            {media.chapterLabel}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-paper/80 transition-colors hover:bg-white/10 hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-black/60">
          <img
            src={media.src}
            alt={media.alt}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[68vh] w-auto object-contain"
          />
        </div>

        <div className="border-t border-rule-dark px-5 py-4">
          <p className="max-w-3xl text-sm leading-relaxed text-paper/80">{media.storyNote}</p>
        </div>
      </div>
    </div>
  );
}

interface LegalModalProps {
  type: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export function LegalModal({type, onClose}: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [type, onClose]);

  if (!type) return null;

  const isTerms = type === 'terms';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isTerms ? 'Terms of Service' : 'Privacy Policy'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-paper p-6 sm:p-8 border border-rule text-ink"
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-rule pb-4">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            {isTerms ? PORTFOLIO_TEXT.legalLinks.terms : PORTFOLIO_TEXT.legalLinks.privacy}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center text-slate-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isTerms ? (
          <div className="space-y-4 text-sm leading-relaxed text-slate-muted">
            <p>
              All written content, branding, and portfolio materials presented on this site belong to
              Debangsu Chakraborty and NOVO Production unless otherwise noted.
            </p>
            <p>
              Project availability, timelines, and deliverables are confirmed individually through
              direct email communication around academic commitments.
            </p>
            <p>
              Professional links and the enquiry form are provided strictly for project enquiries
              and collaboration.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm leading-relaxed text-slate-muted">
            <p>
              This portfolio protects personal privacy: no residential address or personal phone
              number is published anywhere on this site or in downloadable files.
            </p>
            <p>
              This site does not collect personal data automatically, run third-party ad trackers,
              or store or publish contact form submissions on a backend database.
            </p>
            <p>
              When you submit the enquiry form, your own email application opens with a drafted
              message addressed directly to the portfolio contact email.
            </p>
          </div>
        )}

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-ink px-5 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-amber-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const buildBriefText = () =>
    [
      `Hi Debangsu,`,
      ``,
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Subject: ${subject.trim()}`,
      ``,
      message.trim(),
    ].join('\n');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      setError('Please fill in all fields before sending.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    const mailSubject = encodeURIComponent(
      `${trimmedSubject} — ${trimmedName}`
    );
    const mailBody = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${PORTFOLIO_TEXT.contact.email}?subject=${mailSubject}&body=${mailBody}`;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="border border-rule-dark bg-ink-soft p-6 sm:p-8 text-paper">
        <div className="mb-3 flex items-center gap-2.5 text-amber-bright">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold">Enquiry ready to send</h3>
        </div>
        <p className="text-sm leading-relaxed text-paper/75">
          Your message has been drafted in your email app for{' '}
          <a
            href={`mailto:${PORTFOLIO_TEXT.contact.email}`}
            className="underline decoration-amber-bright/60 underline-offset-4 hover:text-amber-bright"
          >
            {PORTFOLIO_TEXT.contact.email}
          </a>
          . Submissions are never stored publicly on this website.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="border border-paper/25 px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            Edit Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-rule-dark bg-ink-soft p-6 sm:p-8 text-paper"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-rule-dark pb-4">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-amber-bright" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold tracking-tight text-paper">
            Send an Enquiry
          </h3>
        </div>
        <span className="font-mono text-[11px] text-paper/55">
          Direct email · Private
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block font-mono text-[11px] text-paper/65">
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full border border-rule-dark bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-amber-bright focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block font-mono text-[11px] text-paper/65">
            Professional Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={150}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-rule-dark bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-amber-bright focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-subject" className="mb-1.5 block font-mono text-[11px] text-paper/65">
          Enquiry Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          maxLength={150}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Video editing, branding, 3D visuals, or collaboration"
          className="w-full border border-rule-dark bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-amber-bright focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="mb-1.5 block font-mono text-[11px] text-paper/65">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your idea, project scope, or preferred timeline."
          className="w-full resize-y border border-rule-dark bg-ink px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/35 focus:border-amber-bright focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-amber-bright">
          {error}
        </p>
      )}

      <p className="mt-3 text-xs leading-relaxed text-paper/55">
        Only these details are used to draft an email in your mail app—nothing is stored or
        published on this website.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-amber-bright px-6 py-3 text-xs font-semibold tracking-wide text-ink whitespace-nowrap shrink-0 transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Send Enquiry via Email</span>
        </button>
      </div>
    </form>
  );
}
