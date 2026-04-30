import ForgotPassword from '@/feature/auth/components/ForgotPassword';
import loginBackground from '@/assets/loginbg.png';
import logo from '@/assets/logo.png';
import { ArrowLeft, MailCheck, ShieldCheck } from 'lucide-react';

const highlights = [
  {
    icon: MailCheck,
    title: 'Instant Recovery',
    description: 'Receive a secure reset link on your registered email within seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected Access',
    description: 'Password reset flow is protected with enterprise-grade safeguards.',
  },
];

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen w-full bg-[#f3f5fb]">
      <div className="grid min-h-screen w-full grid-cols-1 overflow-hidden bg-[#f3f5fb] lg:grid-cols-[1.04fr_0.96fr]">
        <section className="relative min-h-[50vh] overflow-hidden p-4 text-white sm:p-6 lg:min-h-screen lg:p-8">
          <img
            src={loginBackground}
            alt="Industrial refinery at night"
            className="absolute inset-0 h-full w-full object-cover object-[36%_center]"
          />
          <div className="absolute inset-0 bg-[#071a45]/68" />
          <div className="absolute -left-[120px] -top-[200px] h-[420px] w-[420px] rounded-full bg-[#2256ca]/30 blur-3xl" />
          <div className="absolute -bottom-[220px] -right-[90px] h-[420px] w-[420px] rounded-full bg-[#0f2f73]/80 blur-2xl" />
          <div className="relative z-10 flex h-full flex-col">
            <img
              src={logo}
              alt="Petrokens AI QC Solutions"
              className="h-[62px] w-fit brightness-0 invert sm:h-[70px]"
            />
            <span className="mt-6 inline-flex w-fit rounded-full bg-[#153579]/80 px-4 py-1.5 text-[10px] font-medium tracking-wide sm:text-xs">
              ACCOUNT RECOVERY
            </span>
            <h1 className="mt-5 max-w-[560px] text-[34px] font-semibold leading-[1.15] sm:text-[50px]">
              Reset Your Password.
              <br />
              <span className="text-[#76b2ff]">Regain secure access</span> to your workspace.
            </h1>
            <p className="mt-5 max-w-[510px] text-sm text-white/85 sm:text-[24px] sm:leading-[1.35] lg:text-[22px]">
              Enter your registered email and we will send a secure reset link to help you continue
              your workflow.
            </p>
            <div className="mt-8 space-y-3.5">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex max-w-[470px] items-start gap-3 rounded-2xl bg-[#12357b]/72 p-3.5 shadow-[0_10px_24px_rgba(6,18,45,0.35)]"
                >
                  <span className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1d448f]/95">
                    <item.icon className="h-5 w-5 text-[#9ec9ff]" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold">{item.title}</h3>
                    <p className="mt-1 text-[13px] text-white/80">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-auto flex items-center gap-2 pt-6 text-sm text-white/90">
              <ArrowLeft className="h-4 w-4" />
              <span>Use your official registered email for faster verification.</span>
            </div>
          </div>
        </section>

        <section className="flex min-h-[44vh] items-center justify-center p-5 sm:p-8 lg:min-h-screen lg:items-center">
          <div className="w-full max-w-[560px] rounded-[24px] bg-[#f8f9fd] px-3 py-4 shadow-[0_18px_55px_rgba(15,23,42,0.10)] sm:rounded-[28px] sm:px-10 sm:py-6">
            <ForgotPassword />
          </div>
        </section>
      </div>
    </div>
  );
}
