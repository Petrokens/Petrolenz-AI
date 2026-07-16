import LoginForm from '../components/LoginForm';
import loginBackground from '@/assets/loginbg.png';
import logo from '@/assets/logo.png';
import { Bolt, LockKeyhole, ShieldCheck, Users } from 'lucide-react';

const featureItems = [
  {
    icon: ShieldCheck,
    title: 'Accurate & Reliable',
    description: 'AI-driven precision for error-free document verification.',
  },
  {
    icon: Bolt,
    title: 'Faster Workflows',
    description: 'Automate verification and save valuable time.',
  },
  {
    icon: LockKeyhole,
    title: 'Secure & Compliant',
    description: 'Enterprise-grade security and industry compliance.',
  },
];

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full bg-[#f3f5fb]">
      <div className="grid min-h-screen w-full grid-cols-1 overflow-hidden bg-[#f3f5fb] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative min-h-[56vh] overflow-hidden p-4 text-white sm:p-6 lg:min-h-screen lg:p-8">
          <img
            src={loginBackground}
            alt="Industrial refinery at night"
            className="absolute inset-0 h-full w-full object-cover object-[33%_center]"
          />
          <div className="absolute inset-0 bg-[#031335]/60" />
          <div className="absolute -bottom-[260px] -right-[120px] h-[480px] w-[480px] rounded-full border border-[#4f7dff]/25 bg-[#0b2e73]/20 blur-2xl" />
          <div className="absolute -bottom-[260px] -left-[100px] h-[520px] w-[520px] rounded-full bg-[#0a1f51]" />
          <div className="absolute right-[-72px] top-[-60px] hidden h-[120%] w-[220px] rounded-[50%] bg-[#f3f5fb] lg:block" />
          <div className="relative z-10 flex h-full flex-col">
            <img
              src={logo}
              alt="Petrolenz AI QC Solutions"
              className="h-[62px] w-fit brightness-0 invert sm:h-[70px]"
            />
            <span className="mt-4 inline-flex w-fit rounded-full bg-[#13336f]/80 px-4 py-1.5 text-[10px] font-medium tracking-wide sm:text-xs">
              AI-POWERED QUALITY ASSURANCE
            </span>
            <h1 className="mt-5 max-w-[560px] text-[34px] font-semibold leading-[1.15] sm:text-[50px]">
              Engineering Documents.
              <br />
              <span className="text-[#64a3ff]">Verified by AI.</span> Trusted by Experts.
            </h1>
            <p className="mt-5 max-w-[540px] text-sm text-white/85 sm:text-[28px] sm:leading-[1.35] lg:text-[24px]">
              Petrolenz AI QA&QC Checker ensures accuracy, compliance, and excellence in every
              engineering document.
            </p>
            <div className="mt-7 space-y-3.5">
              {featureItems.map((item) => (
                <div
                  key={item.title}
                  className="flex max-w-[450px] items-start gap-3 rounded-2xl bg-[#0f2f73]/75 p-3.5 shadow-[0_10px_24px_rgba(6,18,45,0.35)]"
                >
                  <span className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1b3f89]/95">
                    <item.icon className="h-5 w-5 text-[#8ec2ff]" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold">{item.title}</h3>
                    <p className="mt-1 text-[13px] text-white/80">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-auto flex items-center gap-3 pt-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f2f73]/70">
                <Users className="h-5 w-5 text-[#9ec9ff]" />
              </span>
              <div>
                <p className="max-w-[380px] text-[13px] font-medium text-white/95">
                  Trusted by 1000+ Engineering Professionals
                </p>
                <p className="text-xs text-white/75">Across industries worldwide</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-h-[44vh] items-center justify-center p-5 sm:p-8 lg:min-h-screen">
          <div className="w-full max-w-[560px] rounded-[24px] bg-[#f8f9fd] px-2 pb-4 pt-2 shadow-[0_18px_55px_rgba(15,23,42,0.10)] sm:rounded-[28px] sm:px-9 sm:pb-4 sm:pt-4">
            <LoginForm />
          </div>
        </section>
      </div>
    </div>
  );
}














