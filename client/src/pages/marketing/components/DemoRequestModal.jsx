import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Send, X } from 'lucide-react';
import { INDUSTRIES_SERVED } from '../data';
import { submitDemoRequest } from '@/services/demoRequestService';

const AREAS_OF_INTEREST = [
  'Engineering Quality',
  'Procurement',
  'Project Controls',
  'Enterprise Knowledge Intelligence',
  'Engineering Excellence',
  'Digital Transformation',
  'Risk Management',
  'Technology Strategy',
  'Platform Support & Implementation',
  'Other',
];

const INITIAL_FORM = {
  name: '',
  company: '',
  designation: '',
  email: '',
  phone: '',
  country: '',
  industry: '',
  interest: '',
  message: '',
};

export function DemoRequestModal({ open, onClose, source = 'header-get-demo' }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setForm(INITIAL_FORM);
      setStatus('idle');
      setError('');
    }
  }, [open]);

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('submitting');
    setError('');

    try {
      await submitDemoRequest({ ...form, source });
      setStatus('success');
    } catch (submitError) {
      setStatus('error');
      setError(submitError.message || 'Unable to submit your request.');
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="presentation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
            aria-label="Close demo request form"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-request-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[min(90vh,820px)] overflow-y-auto rounded-[1.35rem] border border-slate-200/90 bg-white shadow-[0_32px_80px_-24px_rgba(15,23,42,0.35)]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur-sm sm:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#059669]">
                  Request a demo
                </p>
                <h2 id="demo-request-title" className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Tell us about your organization
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Share your details and our team will schedule a tailored Petrolenz demonstration.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {status === 'success' ? (
              <div className="px-6 py-10 text-center sm:px-8">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#059669]/10 text-[#059669]">
                  <Send className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">Request submitted</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Thank you, {form.name}. Your demo request has been saved and our team will contact you
                  at <span className="font-semibold text-slate-800">{form.email}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="landing-footer-cta-btn mt-8 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-6 py-6 sm:px-8 sm:py-7">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Name</span>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={updateField('name')}
                      placeholder="Your full name"
                      autoComplete="name"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Company</span>
                    <input
                      type="text"
                      name="company"
                      required
                      value={form.company}
                      onChange={updateField('company')}
                      placeholder="Organization name"
                      autoComplete="organization"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Designation</span>
                    <input
                      type="text"
                      name="designation"
                      value={form.designation}
                      onChange={updateField('designation')}
                      placeholder="Your role or title"
                      autoComplete="organization-title"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Email address</span>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={updateField('email')}
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={updateField('phone')}
                      placeholder="+1 234 567 8900"
                      autoComplete="tel"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Country</span>
                    <input
                      type="text"
                      name="country"
                      value={form.country}
                      onChange={updateField('country')}
                      placeholder="Your country"
                      autoComplete="country-name"
                    />
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Industry</span>
                    <select
                      name="industry"
                      value={form.industry}
                      onChange={updateField('industry')}
                      className={form.industry ? '' : 'landing-contact-select-placeholder'}
                    >
                      <option value="">Select industry</option>
                      {INDUSTRIES_SERVED.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="landing-contact-field sm:col-span-1">
                    <span>Area of interest</span>
                    <select
                      name="interest"
                      value={form.interest}
                      onChange={updateField('interest')}
                      className={form.interest ? '' : 'landing-contact-select-placeholder'}
                    >
                      <option value="">Select area of interest</option>
                      {AREAS_OF_INTEREST.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="landing-contact-field sm:col-span-2">
                    <span>Message</span>
                    <textarea
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={updateField('message')}
                      placeholder="Tell us about your project, challenges, or objectives..."
                    />
                  </label>
                </div>

                {error ? (
                  <p className="mt-4 text-sm font-medium text-red-600" role="alert">
                    {error}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="landing-footer-cta-btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit request
                        <Send className="h-4 w-4" aria-hidden />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
