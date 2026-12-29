import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { contactService, ContactSubmission } from '@/services/api';

export const ContactPage: React.FC = () => {
  const [form, setForm] = useState<ContactSubmission>({
    name: '',
    email: '',
    organization: '',
    topic: 'general',
    message: '',
  });
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await contactService.submitContact(form);
      if (res.accepted) {
        setSubmittedRef(res.referenceId);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <span className="font-mono text-xs font-semibold tracking-widest text-[#00E5FF] uppercase">
        Get in Touch
      </span>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#F5F7FA] sm:text-5xl">
        Contact CampusInk
      </h1>
      <p className="mt-3 text-base text-[#BFC8D6]">
        Questions about campus deployments, printer compatibility, or upcoming releases? Send us a
        note below.
      </p>

      {submittedRef ? (
        <div className="glass-panel-strong mt-8 rounded-2xl p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#22E6A1]" />
          <h2 className="mt-3 font-heading text-xl font-bold text-[#F5F7FA]">Message Received</h2>
          <p className="mt-2 text-sm text-[#BFC8D6]">
            Reference ID: <span className="font-mono text-[#00E5FF]">{submittedRef}</span>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel-strong mt-8 space-y-5 rounded-2xl p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#BFC8D6]">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#BFC8D6]">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-org" className="block text-xs font-medium text-[#BFC8D6]">
                University / Organization (Optional)
              </label>
              <input
                id="contact-org"
                type="text"
                value={form.organization}
                onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="contact-topic" className="block text-xs font-medium text-[#BFC8D6]">
                Topic
              </label>
              <select
                id="contact-topic"
                value={form.topic}
                onChange={(e) =>
                  setForm((f) => ({ ...f, topic: e.target.value as ContactSubmission['topic'] }))
                }
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:border-[#00E5FF] focus:outline-none"
              >
                <option value="general">General Inquiry</option>
                <option value="campus-deployment">Campus / Lab Deployment</option>
                <option value="compatibility">Printer Compatibility</option>
                <option value="support">Technical Support</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#BFC8D6]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-[#F5F7FA] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563FF] px-6 py-3 text-sm font-semibold text-[#F5F7FA] transition hover:bg-[#3B76FF] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      )}
    </div>
  );
};
