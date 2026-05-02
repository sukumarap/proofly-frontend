"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Check,
  FolderOpen,
  GalleryHorizontalEnd,
  HardDriveUpload,
  Lock,
  Smartphone,
  Sparkles,
  UploadCloud,
  WandSparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useState, type ReactNode } from "react";

import {
  ApprovalStatusMock,
  ClientGalleryMock,
  CommentBubbleMock,
  DashboardStatsMock,
  ExportFilenamesMock,
  FolderCreationMock,
  GalleryGridMock,
  SelectionCardMock,
  UploadProgressMock,
} from "@/components/landing/mocks";
import { MarketingShell } from "@/components/site/marketing-shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-white/60">
        {eyebrow}
      </span>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">{subtitle}</p>
    </div>
  );
}

function MotionCard({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function HeroFrame({
  title,
  subtitle,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  children,
}: {
  title: string;
  subtitle: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <section className="grid gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-6">
      <div className="space-y-6">
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-white/55"
        >
          Premium proofing workflow
        </motion.div>
        <motion.h1
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-tight md:text-7xl"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-2xl text-base leading-relaxed text-white/65 md:text-lg"
        >
          {subtitle}
        </motion.p>
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <Link href={primaryHref}>
            <Button className="h-12 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 px-6 text-white shadow-lg shadow-primary/20 hover:brightness-110">
              {primaryLabel}
            </Button>
          </Link>
          <Link href={secondaryHref}>
            <Button variant="outline" className="h-12 rounded-full border-white/10 bg-white/5 px-6 text-white hover:bg-white/10">
              {secondaryLabel}
            </Button>
          </Link>
        </motion.div>
      </div>

      <motion.div
        className="relative"
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
        whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        onMouseMove={(event) => {
          if (reduceMotion) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x, y });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{
          transformStyle: "preserve-3d",
          transform: reduceMotion ? undefined : `perspective(1600px) rotateX(${tilt.y * -8}deg) rotateY(${tilt.x * 10}deg)`,
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}

function PageFrame({ children }: { children: ReactNode }) {
  return <MarketingShell>{children}</MarketingShell>;
}

export function FeaturesPage() {
  return (
    <PageFrame>
      <HeroFrame
        title="Every feature exists to remove a real photographer pain point."
        subtitle="Proofly is designed around one job: get from preview upload to selected originals faster, with less confusion and fewer follow-ups."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/demo"
        secondaryLabel="See demo"
      >
        <div className="rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <DashboardStatsMock />
            <div className="grid gap-4">
              <SelectionCardMock />
              <UploadProgressMock />
            </div>
          </div>
        </div>
      </HeroFrame>

      <section className="py-12">
        <SectionHeader
          eyebrow="Feature map"
          title="Built for the full proofing workflow."
          subtitle="The product is not a gallery-only widget. It tracks selections, comments, exports, and folder creation as one connected system."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[
            ["Private client galleries", "Share clean, passwordless galleries with unique links."],
            ["Auto-saved selections", "Selections are remembered instantly across devices."],
            ["Photo comments", "Comments live on the exact image, not in a messy chat thread."],
            ["Filename export", "Selected photos become export-ready filename chips."],
            ["Helper desktop app", "Locate originals on your machine without manual searching."],
            ["Ready-folder automation", "Selection becomes an edit-ready folder automatically."],
          ].map(([title, text], index) => (
            <MotionCard
              key={title}
              delay={index * 0.03}
              className="rounded-[1.8rem] border border-white/10 bg-white/[0.05] p-5 shadow-[0_20px_80px_rgba(15,23,42,0.2)]"
            >
              <div className="flex items-center justify-between gap-4">
                <Sparkles className="h-5 w-5 text-cyan-300" />
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/45">Feature</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
            </MotionCard>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

export function HowItWorksPage() {
  const steps = [
    { icon: UploadCloud, title: "Upload preview JPGs", text: "Use the helper app to sync selected previews fast." },
    { icon: GalleryHorizontalEnd, title: "Share private gallery", text: "Send one link instead of a long WhatsApp thread." },
    { icon: Smartphone, title: "Client selects on mobile", text: "Tap-to-select feels simple on any phone." },
    { icon: BadgeCheck, title: "Proofly captures filenames", text: "Selected images are recorded as filename chips." },
    { icon: HardDriveUpload, title: "Helper app scans local storage", text: "The desktop app finds originals on your machine." },
    { icon: FolderOpen, title: "Ready folder is created", text: "A new folder appears ready for editing or printing." },
    { icon: WandSparkles, title: "Edit and deliver faster", text: "Less manual sorting means faster turnaround." },
  ];

  return (
    <PageFrame>
      <HeroFrame
        title="A selection workflow that ends with a ready folder."
        subtitle="Proofly closes the gap between client choices and local originals. The workflow is clear for the client and efficient for the photographer."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/features"
        secondaryLabel="Explore features"
      >
        <div className="grid gap-4 rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <FolderCreationMock />
          <div className="grid gap-4 md:grid-cols-2">
            <CommentBubbleMock />
            <ExportFilenamesMock />
          </div>
        </div>
      </HeroFrame>

      <section className="py-12">
        <SectionHeader
          eyebrow="Workflow"
          title="Seven steps from upload to delivery."
          subtitle="Each step reduces friction between the client picking photos and the photographer creating the final folder."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-7">
          {steps.map((step, index) => (
            <MotionCard key={step.title} delay={index * 0.03} className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-4 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/10">
                <step.icon className="h-5 w-5 text-cyan-300" />
              </div>
              <p className="mt-4 text-sm font-semibold">{step.title}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/55">{step.text}</p>
            </MotionCard>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

export function UseCasesPage() {
  const cases = [
    ["Wedding", "Big galleries, lots of comments, tight turnaround."],
    ["Baby shoot", "Parents want fast approvals and simple mobile selection."],
    ["Corporate", "Teams need structured selections and clean exports."],
    ["Fashion", "Creative teams move quickly and need file certainty."],
    ["Studios", "Multiple events need one repeatable workflow."],
  ];

  return (
    <PageFrame>
      <HeroFrame
        title="Built for real photography businesses."
        subtitle="Proofly fits wedding, portrait, corporate, and studio workflows without forcing clients into messy chat-based selection."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/demo"
        secondaryLabel="View demo"
      >
        <div className="rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <ClientGalleryMock />
        </div>
      </HeroFrame>

      <section className="py-12">
        <SectionHeader
          eyebrow="Use cases"
          title="Same workflow, different studio needs."
          subtitle="The pain changes by genre. The solution stays the same: private gallery, selection tracking, comments, and automatic ready-folder creation."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {cases.map(([title, pain], index) => (
            <MotionCard key={title} delay={index * 0.03} className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5">
              <p className="text-lg font-semibold">{title}</p>
              <div className="mt-4 grid gap-3 text-sm leading-relaxed">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-white/70">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Pain</p>
                  <p className="mt-2">{pain}</p>
                </div>
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-white">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-emerald-200/70">Proofly</p>
                  <p className="mt-2">Private selection, filename capture, and a ready folder without manual follow-up.</p>
                </div>
              </div>
            </MotionCard>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

export function PricingPage() {
  const plans = [
    {
      name: "Trial",
      price: "₹0",
      desc: "14 days or 1 event. Perfect to test your full workflow.",
      featured: false,
      bestFor: "First event setup",
      details: "Up to 300 images · up to 3 active selector sessions",
    },
    {
      name: "Event Standard",
      price: "₹599 / event",
      desc: "Best fit for most paid shoots with smooth client approvals.",
      featured: true,
      bestFor: "Weddings and family events",
      details: "Up to 3,000 images · up to 10 active selector sessions",
    },
    {
      name: "Studio Growth",
      price: "₹3,499 / month",
      desc: "For studios running multiple projects every week.",
      featured: false,
      bestFor: "High-output teams",
      details: "10 active events · up to 20,000 images/month · up to 50 selector sessions",
    },
  ];

  return (
    <PageFrame>
      <HeroFrame
        title="Pricing built for photographer outcomes, not feature clutter."
        subtitle="Clients never see upgrade prompts. Billing stays in your studio dashboard."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/contact"
        secondaryLabel="Talk to sales"
      >
        <div className="rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <DashboardStatsMock />
        </div>
      </HeroFrame>

      <section className="py-12">
        <div className="mb-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
          All paid prices are shown as base price. Taxes are billed as <span className="font-semibold">+18% GST</span> at checkout.
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <MotionCard
              key={plan.name}
              delay={index * 0.04}
              className={cn(
                "rounded-[2rem] border p-6",
                plan.featured
                  ? "border-cyan-400/30 bg-gradient-to-b from-cyan-400/10 to-white/5 shadow-[0_24px_90px_rgba(34,211,238,0.12)]"
                  : "border-white/10 bg-white/[0.05]"
              )}
            >
              {plan.featured ? (
                <span className="inline-flex rounded-full bg-cyan-400/15 px-3 py-1 text-[11px] font-medium text-cyan-200">
                  Most popular
                </span>
              ) : null}
              <p className="mt-4 text-lg font-semibold">{plan.name}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">{plan.price}</p>
              <p className="mt-2 text-xs uppercase tracking-wide text-white/55">Best for: {plan.bestFor}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{plan.desc}</p>
              <details className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/70">
                <summary className="cursor-pointer font-medium">View plan details</summary>
                <p className="mt-2">{plan.details}</p>
              </details>
              <Link href={plan.name === "Studio Growth" ? "/contact" : "/signup"} className="mt-6 block">
                <Button className={cn("h-11 w-full rounded-full", plan.featured ? "bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 text-white" : "bg-white/10 text-white hover:bg-white/15")}>
                  {plan.name === "Studio Growth" ? "Talk to sales" : "Choose plan"}
                </Button>
              </Link>
            </MotionCard>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

export function SecurityPage() {
  const items = [
    ["Only previews upload", "You never expose RAW originals."],
    ["Watermarked galleries", "Protect deliverables before approval."],
    ["Private event links", "Each gallery stays isolated."],
    ["Originals stay local", "Helper app finds files on your machine."],
  ];

  return (
    <PageFrame>
      <HeroFrame
        title="Security designed for real studio work."
        subtitle="Proofly keeps previews private, originals local, and access scoped to the right event."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/features"
        secondaryLabel="See features"
      >
        <div className="rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <ApprovalStatusMock />
        </div>
      </HeroFrame>

      <section className="py-12">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {items.map(([title, text], index) => (
            <MotionCard key={title} delay={index * 0.03} className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5">
              <Lock className="h-5 w-5 text-cyan-300" />
              <p className="mt-4 text-lg font-semibold">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
            </MotionCard>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

export function DemoPage() {
  return (
    <PageFrame>
      <HeroFrame
        title="Preview the workflow before you commit."
        subtitle="See uploads, selections, comments, exports, and folder creation in one dashboard preview."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/contact"
        secondaryLabel="Book demo"
      >
        <div className="grid gap-4 rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <DashboardStatsMock />
          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="grid gap-4">
              <ClientGalleryMock />
              <CommentBubbleMock className="max-w-none" />
            </div>
            <div className="grid gap-4">
              <ExportFilenamesMock />
              <FolderCreationMock />
            </div>
          </div>
        </div>
      </HeroFrame>

      <section className="py-12">
        <SectionHeader
          eyebrow="Preview UI"
          title="Actual product may vary slightly."
          subtitle="This is a visual demo of the workflow, not a placeholder block."
        />
        <div className="mt-10 rounded-[2rem] border border-white/10 bg-white/[0.04] p-4">
          <p className="pb-4 text-center text-[11px] uppercase tracking-[0.24em] text-white/40">
            Preview UI (actual product may vary slightly)
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="grid gap-4">
              <GalleryGridMock />
              <UploadProgressMock />
            </div>
            <div className="grid gap-4">
              <SelectionCardMock />
              <ApprovalStatusMock />
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}

export function ContactPage() {
  return (
    <PageFrame>
      <HeroFrame
        title="Book a demo and see the ready-folder workflow in action."
        subtitle="If your team handles large photo events, Proofly can remove the manual selection bottleneck."
        primaryHref="/signup"
        primaryLabel="Start free"
        secondaryHref="/demo"
        secondaryLabel="Try demo gallery"
      >
        <div className="rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.45)] backdrop-blur-xl">
          <div className="grid gap-4 md:grid-cols-2">
            <MotionCard className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">Demo response</p>
              <p className="mt-3 text-lg font-semibold">We usually reply in one business day.</p>
              <p className="mt-2 text-sm leading-relaxed text-white/60">Share your event volume and current workflow. We’ll show the fastest setup path.</p>
            </MotionCard>
            <MotionCard className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">Best for</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Weddings", "Studios", "Corporate", "Fashion", "Baby shoots"].map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                    {item}
                  </span>
                ))}
              </div>
            </MotionCard>
          </div>
        </div>
      </HeroFrame>

      <section className="py-12">
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <MotionCard className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6">
            <p className="text-sm font-semibold">What you get in the demo</p>
            <div className="mt-4 grid gap-3">
              {[
                "Upload previews and share a private gallery",
                "Client selection and comments on mobile",
                "Filename capture and ready-folder creation",
                "A workflow walkthrough for your studio",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/75">
                  <Check className="h-4 w-4 text-emerald-300" />
                  {item}
                </div>
              ))}
            </div>
          </MotionCard>
          <MotionCard className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6">
            <p className="text-sm font-semibold">Need a faster answer?</p>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              Start the free plan now and move at your own pace. The demo is useful if you want to see the workflow before inviting your team.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup">
                <Button className="h-11 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 text-white">Start free</Button>
              </Link>
              <Link href="/demo">
                <Button variant="outline" className="h-11 rounded-full border-white/10 bg-white/5 text-white hover:bg-white/10">
                  Try demo gallery
                </Button>
              </Link>
            </div>
          </MotionCard>
        </div>
      </section>
    </PageFrame>
  );
}
