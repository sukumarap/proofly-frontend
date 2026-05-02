"use client";

import Image from "next/image";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Check,
  ChevronRight,
  Clock3,
  Download,
  ImagePlus,
  FolderOpen,
  GalleryHorizontalEnd,
  HardDriveUpload,
  Lock,
  MessageCircleMore,
  MessageSquareText,
  PencilRuler,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UploadCloud,
  WandSparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  ApprovalStatusMock,
  ClientGalleryMock,
  CommentBubbleMock,
  DashboardStatsMock,
  ExportFilenamesMock,
  FolderCreationMock,
  GalleryGridMock,
  PainPointMock,
  SelectionCardMock,
  UploadProgressMock,
} from "@/components/landing/mocks";
import { cn } from "@/lib/utils";
import { helperAppDownloadUrl } from "@/lib/helper-app";

const trustLogos = [
  "Emma Weddings",
  "Black Coffee Studio",
  "Wedding Narratives",
  "Shutterink",
  "Picture Diary",
  "Pixel House",
];

const useCases = [
  {
    title: "Wedding",
    pain: "Thousands of images. Many comments. Tight turnaround.",
    solution: "Proofly keeps selections, approvals, and ready folders in one clean workflow.",
  },
  {
    title: "Baby Shoot",
    pain: "Parents want quick approvals and lots of follow-up support.",
    solution: "Mobile gallery + auto-save makes family approvals simple and calm.",
  },
  {
    title: "Corporate",
    pain: "Teams need fast curation, clean exports, and brand control.",
    solution: "Track approvals, comments, and export selected originals without manual sorting.",
  },
  {
    title: "Fashion",
    pain: "Creative teams move quickly and hate file confusion.",
    solution: "Selections become filename chips that your helper app resolves locally.",
  },
  {
    title: "Studios",
    pain: "Multiple events, multiple clients, too many moving parts.",
    solution: "Manage galleries, exports, and edit-ready folders from one dashboard.",
  },
];

const features = [
  { icon: GalleryHorizontalEnd, title: "Client gallery", text: "Private, mobile-first gallery that feels premium from the first tap." },
  { icon: Check, title: "Photo selection", text: "Tap to select, auto-save, and return later without losing work." },
  { icon: MessageCircleMore, title: "Comments", text: "Comments sit on specific photos so nothing gets lost in chat." },
  { icon: BarChart3, title: "Dashboard tracking", text: "See uploads, selections, comments, and completion in one place." },
  { icon: Download, title: "Export filenames", text: "Selected images become filename chips ready for matching." },
  { icon: ShieldCheck, title: "Watermark protection", text: "Share previews without exposing your original files." },
  { icon: HardDriveUpload, title: "Originals stay local", text: "Only previews go to Proofly. RAWs stay on your machine." },
  { icon: BadgeCheck, title: "Approval workflow", text: "Track what is chosen, approved, and ready for delivery." },
  { icon: PencilRuler, title: "Studio workflow", text: "Built for real studio delivery, not a flimsy proof gallery." },
  { icon: Sparkles, title: "Helper desktop app", text: "Automatically finds originals and organizes output folders." },
  { icon: FolderOpen, title: "Ready folder automation", text: "The most important step is automatic: selection becomes a folder." },
];

const comparisons = [
  { label: "WhatsApp", pain: "Chaotic", exports: "No", comments: "Scattered", folder: "Manual" },
  { label: "Google Drive", pain: "Bare-bones", exports: "No", comments: "Noisy", folder: "Manual" },
  { label: "Manual Excel", pain: "Slow", exports: "Partial", comments: "External", folder: "Manual" },
  { label: "Proofly", pain: "Professional", exports: "Yes", comments: "Built-in", folder: "Automatic" },
];

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {eyebrow ? (
        <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-white/60">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-5xl">{title}</h2>
      {subtitle ? <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">{subtitle}</p> : null}
    </div>
  );
}

function AnimatedCounter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min((now - start) / duration, 1);
      setValue(Math.round(to * elapsed));
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);

  return (
    <span>
      {value}
      {suffix}
    </span>
  );
}

function FloatingStat({
  title,
  value,
  icon: Icon,
  className,
}: {
  title: string;
  value: ReactNode;
  icon: ComponentType<{ className?: string }>;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={cn(
        "rounded-3xl border border-white/10 bg-white/[0.06] p-4 text-white shadow-[0_18px_80px_rgba(15,23,42,0.35)] backdrop-blur-xl",
        className
      )}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/45">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <Icon className="h-5 w-5 text-cyan-300" />
      </div>
    </motion.div>
  );
}

function HeroPreview() {
  const reduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[42rem] rounded-[2.4rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.55)] backdrop-blur-xl"
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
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
      <div className="absolute inset-0 rounded-[2.4rem] bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.14),transparent_30%)]" />
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 p-4 md:p-6">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.04),transparent)]" />
        <div className="absolute -left-8 top-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -right-12 bottom-4 h-36 w-36 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="relative grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">Proofly workspace</p>
                <p className="text-xs text-white/55">Preview UI (actual product may vary slightly)</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
                Live event
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FloatingStat title="Uploaded" value={<AnimatedCounter to={2450} />} icon={UploadCloud} />
              <FloatingStat title="Selected" value={<AnimatedCounter to={128} />} icon={Check} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FloatingStat title="Comments" value={<AnimatedCounter to={36} />} icon={MessageSquareText} />
              <FloatingStat title="Ready" value="Folder created" icon={FolderOpen} />
            </div>
          </div>

          <div className="space-y-3">
            <UploadProgressMock />
            <SelectionCardMock title="Selection capture" subtitle="Client taps selections and Proofly tracks filenames." />
          </div>
        </div>

        <div className="relative mt-4 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-4">
            <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/45">Background preview grid</p>
            <GalleryGridMock className="gap-2" />
          </div>
          <div className="space-y-3">
            <ApprovalStatusMock />
            <CommentBubbleMock className="max-w-full" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden bg-[#050816] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8rem] top-[-6rem] h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-4rem] top-28 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_35%)]" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/55 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" alt="Proofly logo" width={36} height={36} className="rounded-xl" priority />
            <div>
              <p className="text-sm font-semibold tracking-tight">Proofly</p>
              <p className="text-[11px] text-white/45">Photo proofing, built for pros</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-white/65 lg:flex">
            {[
              ["Features", "#features"],
              ["How it works", "#how-it-works"],
              ["Use cases", "#use-cases"],
              ["Pricing", "/pricing"],
              ["Security", "#security"],
              ["Demo", "#demo"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              href.startsWith("/") ? (
                <Link key={label} href={href} className="transition-colors hover:text-white">
                  {label}
                </Link>
              ) : (
                <a key={label} href={href} className="transition-colors hover:text-white">
                  {label}
                </a>
              )
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href={helperAppDownloadUrl} target="_blank" rel="noreferrer" className="hidden md:inline-flex">
              <Button variant="secondary" className="h-10 rounded-full px-4 text-white">
                Download App
              </Button>
            </a>
            <Link href="/login" className="hidden md:inline-flex">
              <Button variant="ghost" className="h-10 rounded-full px-4 text-white hover:bg-white/10 hover:text-white">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="h-10 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 px-5 text-white shadow-lg shadow-primary/20 hover:brightness-110">
                Start free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative">
        <section className="mx-auto grid max-w-7xl gap-14 px-5 pb-16 pt-12 md:grid-cols-[1.02fr_0.98fr] md:px-6 md:pb-24 md:pt-16">
          <div className="space-y-8">
            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-white/55"
            >
              For photographers
            </motion.div>

            <div className="space-y-5">
              <motion.h1
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-tight md:text-7xl"
              >
                Stop chasing photo selections on WhatsApp.
              </motion.h1>
              <motion.p
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="max-w-2xl text-base leading-relaxed text-white/65 md:text-lg"
              >
                Proofly helps photographers upload preview JPGs, collect client selections, capture comments on specific
                images, and automatically turn selected filenames into a ready-to-edit folder.
              </motion.p>
              <motion.p
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="max-w-2xl text-sm leading-relaxed text-cyan-200/90 md:text-base"
              >
                From client selection to ready-to-edit folder - automatically.
              </motion.p>
            </div>

            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <Link href="/signup">
                <Button className="h-12 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 px-6 text-white shadow-lg shadow-primary/20 hover:brightness-110">
                  Start free
                </Button>
              </Link>
              <a href="#demo">
                <Button variant="outline" className="h-12 rounded-full border-white/10 bg-white/5 px-6 text-white hover:bg-white/10">
                  View demo
                </Button>
              </a>
              <a href={helperAppDownloadUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" className="h-12 rounded-full px-6">
                  Download Helper App
                </Button>
              </a>
            </motion.div>

            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="grid gap-3 sm:grid-cols-3"
            >
              {[
                "No credit card required",
                "No login for clients",
                "Works perfectly on mobile",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white/75">
                  {item}
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34 }}
              className="grid gap-3 sm:grid-cols-3"
            >
              {[
                { value: "3k+", label: "photos per event" },
                { value: "<10m", label: "setup to share" },
                { value: "100%", label: "mobile first" },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-white/[0.05] p-4">
                  <p className="text-2xl font-semibold tracking-tight text-white">{item.value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/45">{item.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="relative">
            <HeroPreview />
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] text-white/55 md:justify-start">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Private link</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Selection auto-save</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Filename capture</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 md:px-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] px-5 py-6 backdrop-blur-xl md:px-8">
            <p className="text-center text-[11px] uppercase tracking-[0.22em] text-white/40">Trusted by studios who want less chaos</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center text-sm text-white/55 md:grid-cols-6">
              {trustLogos.map((logo) => (
                <div key={logo} className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="pain-points">
          <SectionHeader
            eyebrow="Why photographers switch"
            title="The old workflow is messy, slow, and easy to mismanage."
            subtitle="WhatsApp and Drive were never designed to track selections, comments, filenames, and ready-folder creation end to end."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <PainPointMock title="WhatsApp chaos" solution="Move selections into a private gallery with auto-save and clean status tracking." />
            <PainPointMock title="Screenshot selections" solution="Clients tap on the actual photos instead of sending confusing screenshots." icon={ImagePlus} />
            <PainPointMock title="Lost filenames" solution="Proofly captures selected filenames so your helper app can resolve originals locally." icon={Sparkles} />
            <PainPointMock title="Editing delays" solution="Selection becomes a ready-to-edit folder automatically. No manual file hunting." icon={FolderOpen} />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="problem-vs-solution">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/45">Messy workflow</p>
              <div className="mt-4 space-y-3">
                {[
                  "Selections buried in chat threads",
                  "Clients keep changing their minds",
                  "You manually rename and hunt files",
                  "Exports happen much later than they should",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-500/10 p-6">
              <p className="text-[11px] uppercase tracking-[0.22em] text-emerald-200/70">Proofly workflow</p>
              <div className="mt-4 space-y-3">
                {[
                  "Private gallery link with selection tracking",
                  "Comments stay attached to the exact image",
                  "Selected filenames are captured instantly",
                  "Helper app creates the ready folder automatically",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-emerald-300/20 bg-white/[0.04] px-4 py-3 text-sm text-white">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="how-it-works">
          <SectionHeader
            eyebrow="How it works"
            title="A selection workflow that ends with a ready folder."
            subtitle="Seven steps from upload to delivery, with the helper app bridging the gap between selected previews and original files."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-7">
            {[
              { icon: UploadCloud, title: "Upload preview JPGs" },
              { icon: MessageCircleMore, title: "Share private gallery" },
              { icon: Smartphone, title: "Client selects on mobile" },
              { icon: BadgeCheck, title: "Proofly captures filenames" },
              { icon: HardDriveUpload, title: "Helper scans local storage" },
              { icon: FolderOpen, title: "Ready folder is created" },
              { icon: WandSparkles, title: "Edit & deliver faster" },
            ].map((step, index) => (
              <motion.div
                key={step.title}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="rounded-[1.6rem] border border-white/10 bg-white/[0.05] p-4 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                  <step.icon className="h-5 w-5 text-cyan-300" />
                </div>
                <p className="mt-4 text-sm font-semibold">{step.title}</p>
                <div className="mt-3 flex items-center justify-center">
                  <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-white/45">{index + 1}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="feature-engine">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Core differentiator"
                title="Selections instantly become your edit-ready folder."
                subtitle="This is the workflow photographers actually need: the client chooses, Proofly captures filenames, and the helper app turns that list into a local folder ready for editing or printing."
              />
              <div className="space-y-3 rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm text-white/75">Selection ticks appear in the client gallery.</p>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm text-white/75">Filename chips are generated from the selected photos.</p>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm text-white/75">Chips fly into a folder that becomes ready for editing.</p>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm text-white/75">The helper app maps them to original files locally.</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <SelectionCardMock />
                <ExportFilenamesMock />
              </div>
              <FolderCreationMock />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="features">
          <SectionHeader
            eyebrow="Features"
            title="Every feature maps to a photographer pain point."
            subtitle="Nothing here is decorative. Each capability shortens the path from upload to delivery."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.03 }}
                className="rounded-[1.8rem] border border-white/10 bg-white/[0.05] p-5"
              >
                <feature.icon className="h-5 w-5 text-cyan-300" />
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{feature.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="demo">
          <SectionHeader
            eyebrow="Dashboard preview"
            title="A fake UI, but the workflow is real."
            subtitle="This preview shows uploads, selections, comments, exports, and the ready-folder result in one layered dashboard."
          />
          <div className="mt-10 rounded-[2.5rem] border border-white/10 bg-white/[0.04] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.35)] md:p-6">
            <p className="px-2 pb-4 text-center text-[11px] uppercase tracking-[0.24em] text-white/40">
              Preview UI (actual product may vary slightly)
            </p>
            <DashboardStatsMock />
            <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="space-y-4">
                <ClientGalleryMock />
                <CommentBubbleMock className="mx-auto max-w-none" text="Please keep these five and remove the rest." />
              </div>
              <div className="space-y-4">
                <ApprovalStatusMock />
                <UploadProgressMock />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="use-cases">
          <SectionHeader
            eyebrow="Use cases"
            title="Built for Indian photography workflows."
            subtitle="Weddings, baby shoots, corporate gigs, fashion, and studio pipelines all need one thing: fewer delays between selection and delivery."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {useCases.map((item, index) => (
              <motion.div
                key={item.title}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.04 }}
                className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5"
              >
                <p className="text-lg font-semibold">{item.title}</p>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Pain</p>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{item.pain}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Proofly</p>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">{item.solution}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="client-experience">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <SectionHeader
                eyebrow="Client experience"
                title="Clients open, select, comment, and submit on mobile."
                subtitle="No login. No confusion. No file naming gymnastics. Just a clean gallery that feels like a real product."
              />
              <div className="mt-8 space-y-3">
                {["Open gallery", "Select photos", "Leave comment on a specific image", "Submit final selection"].map((step) => (
                  <div key={step} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-cyan-200">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-sm text-white/75">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            <ClientGalleryMock />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="photographer-experience">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-4">
              <SectionHeader
                eyebrow="Photographer experience"
                title="Uploads, counts, comments, export, and folder creation in one flow."
                subtitle="Photographers should see progress, not guess it. This dashboard keeps the work visible and quick to act on."
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "Uploads", icon: UploadCloud },
                  { title: "Selections", icon: BadgeCheck },
                  { title: "Exports", icon: Download },
                ].map((item) => (
                  <div key={item.title} className="rounded-3xl border border-white/10 bg-white/[0.05] p-4 text-center">
                    <item.icon className="mx-auto h-5 w-5 text-cyan-300" />
                    <p className="mt-3 text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-[11px] text-white/45">Animated state</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <UploadProgressMock />
              <FolderCreationMock />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="security">
          <SectionHeader
            eyebrow="Security"
            title="Only previews upload. Originals stay local."
            subtitle="Proofly is built around privacy, access control, and protecting your RAWs and finished originals."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["Private galleries", "Each client gets a unique link."],
              ["Watermarked previews", "Protect your work before delivery."],
              ["RAWs stay local", "Original files never leave your machine."],
              ["Access control", "Keep each event isolated and private."],
            ].map(([title, text], index) => (
              <motion.div
                key={title}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.04 }}
                className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5"
              >
                <Lock className="h-5 w-5 text-cyan-300" />
                <p className="mt-4 text-lg font-semibold">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="comparison">
          <SectionHeader
            eyebrow="Comparison"
            title="WhatsApp, Drive, and Excel were never a complete workflow."
            subtitle="Proofly replaces the scattered parts with a single path from selection to ready folder."
          />
          <div className="mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05]">
            <div className="grid grid-cols-5 gap-px bg-white/10 text-sm">
              {["Tool", "Pain", "Exports", "Comments", "Folder"].map((head) => (
                <div key={head} className="bg-slate-950 px-4 py-3 font-medium text-white/60">
                  {head}
                </div>
              ))}
              {comparisons.map((row) => (
                <FragmentRow key={row.label} row={row} />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="pricing">
          <SectionHeader
            eyebrow="Pricing"
            title="Simple pricing for solo photographers, studios, and agencies."
            subtitle="Start free, then scale as your team and event volume grow."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {[
              { name: "Free", price: "₹0", desc: "1 project · 200 photos · 7 days", cta: "Start free" },
              { name: "Studio", price: "₹199 / event", desc: "3,000 photos · 30 days · ready-folder automation", cta: "Choose Studio", featured: true },
              { name: "Agency", price: "Custom", desc: "Multi-client · team workflows · priority support", cta: "Book demo" },
            ].map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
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
                <p className="mt-3 text-sm leading-relaxed text-white/65">{plan.desc}</p>
                <div className="mt-6">
                  <Link href={plan.name === "Agency" ? "#contact" : "/signup"}>
                    <Button
                      className={cn(
                        "h-11 w-full rounded-full",
                        plan.featured ? "bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 text-white" : "bg-white/10 text-white hover:bg-white/15"
                      )}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 md:px-6" id="contact">
          <div className="rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.03] p-8 text-center shadow-[0_24px_100px_rgba(15,23,42,0.35)]">
            <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">Demo / contact</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
              Turn client photo selection into a professional workflow.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">
              If you want fewer follow-ups, less confusion, and a ready-folder at the end of every event, Proofly is
              built for that workflow.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="#demo">
                <Button variant="outline" className="h-11 rounded-full border-white/10 bg-white/5 px-6 text-white hover:bg-white/10">
                  Try demo gallery
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="h-11 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 px-6 text-white">
                  Start free
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function FragmentRow({
  row,
}: {
  row: { label: string; pain: string; exports: string; comments: string; folder: string };
}) {
  return (
    <>
      <div className="bg-slate-950 px-4 py-4 font-medium text-white">{row.label}</div>
      <div className="bg-slate-950 px-4 py-4 text-white/65">{row.pain}</div>
      <div className="bg-slate-950 px-4 py-4 text-white/65">{row.exports}</div>
      <div className="bg-slate-950 px-4 py-4 text-white/65">{row.comments}</div>
      <div className="bg-slate-950 px-4 py-4 text-white/65">{row.folder}</div>
    </>
  );
}
