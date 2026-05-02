"use client";

import { useMemo, type ComponentType, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Clock3,
  FolderOpen,
  ImagePlus,
  MessageSquareText,
  MessageSquareWarning,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";

import { cn } from "@/lib/utils";

function MotionPanel({
  className,
  children,
  delay = 0,
}: {
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function GalleryGridMock({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const tiles = useMemo(
    () => [
      "from-amber-200 via-orange-200 to-rose-200",
      "from-indigo-200 via-sky-200 to-cyan-200",
      "from-emerald-200 via-teal-200 to-lime-200",
      "from-fuchsia-200 via-pink-200 to-rose-200",
      "from-amber-100 via-orange-100 to-yellow-100",
      "from-violet-200 via-indigo-200 to-blue-200",
      "from-rose-200 via-orange-200 to-amber-100",
      "from-cyan-200 via-sky-200 to-indigo-200",
      "from-teal-200 via-emerald-200 to-lime-100",
    ],
    []
  );

  const selected = new Set([0, 2, 4, 7]);

  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {tiles.map((tile, index) => (
        <motion.div
          key={tile}
          className={`relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br ${tile} shadow-[0_10px_30px_rgba(15,23,42,0.12)]`}
          whileHover={reduceMotion ? undefined : { y: -4, scale: 1.02 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.84),transparent_42%)]" />
          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/20 to-transparent" />
          {selected.has(index) ? (
            <motion.span
              initial={reduceMotion ? { opacity: 1 } : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 24, delay: 0.08 + index * 0.04 }}
              className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </motion.span>
          ) : null}
        </motion.div>
      ))}
    </div>
  );
}

export function SelectionCardMock({
  title = "Selection in progress",
  subtitle = "Client picks are live and auto-saved.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 text-white shadow-[0_24px_60px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-white/60">{subtitle}</p>
        </div>
        <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-medium text-emerald-200">
          Live
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {["Selected", "Needs review", "Client comment", "Approved"].map((label, index) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-white/55">{label}</span>
              {index % 2 === 0 ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : null}
            </div>
            <p className="mt-2 text-sm font-medium">{index === 0 ? "128 photos" : index === 1 ? "36 photos" : index === 2 ? "14 notes" : "92 photos"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CommentBubbleMock({
  name = "Client comment",
  text = "Can we keep these and remove the others?",
  className,
}: {
  name?: string;
  text?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className={cn("max-w-xs rounded-2xl border border-white/10 bg-white/10 p-3 text-white shadow-lg backdrop-blur-xl", className)}
    >
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-[11px] font-semibold text-white">
          C
        </span>
        <div>
          <p className="text-[11px] font-semibold">{name}</p>
          <p className="text-[10px] text-white/55">2m ago</p>
        </div>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-white/90">{text}</p>
    </motion.div>
  );
}

export function UploadProgressMock() {
  const reduceMotion = useReducedMotion();
  return (
    <MotionPanel className="rounded-3xl border border-border bg-white/90 p-4 shadow-soft" delay={0.08}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Upload progress</p>
          <p className="text-xs text-muted-foreground">Preview JPGs syncing to the gallery</p>
        </div>
        <span className="text-xs font-semibold text-primary">82%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400"
          initial={reduceMotion ? { width: "82%" } : { width: "0%" }}
          whileInView={{ width: "82%" }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </div>
      <div className="mt-3 space-y-2">
        {[
          ["IMG_2401.JPG", "Uploaded"],
          ["IMG_2402.JPG", "Uploaded"],
          ["IMG_2403.JPG", "Queued"],
        ].map(([name, state], index) => (
          <motion.div
            key={name}
            className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2.5"
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + index * 0.08 }}
          >
            <span className="text-xs font-medium text-slate-700">{name}</span>
            <span className="text-[11px] text-slate-500">{state}</span>
          </motion.div>
        ))}
      </div>
    </MotionPanel>
  );
}

export function DashboardStatsMock() {
  const stats = [
    { label: "Photos uploaded", value: "2,450", icon: UploadCloud },
    { label: "Selected", value: "128", icon: Check },
    { label: "Comments", value: "36", icon: MessageSquareText },
    { label: "Ready folder", value: "Created", icon: FolderOpen },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <MotionPanel key={stat.label} delay={index * 0.05}>
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 text-white shadow-[0_18px_40px_rgba(15,23,42,0.25)] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.18em] text-white/45">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{stat.value}</p>
          </div>
        </MotionPanel>
      ))}
    </div>
  );
}

export function ExportFilenamesMock() {
  const filenames = ["EMA_0241.CR3", "EMA_0245.CR3", "EMA_0259.CR3", "EMA_0267.CR3", "EMA_0271.CR3"];
  return (
    <MotionPanel className="rounded-3xl border border-border bg-white/90 p-4 shadow-soft" delay={0.08}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Selected filenames</p>
          <p className="text-xs text-muted-foreground">Ready for export and helper matching</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-medium text-emerald-700">Matched locally</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {filenames.map((file, index) => (
          <motion.span
            key={file}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 + index * 0.08, type: "spring", stiffness: 260, damping: 24 }}
            className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-medium text-indigo-700"
          >
            {file}
          </motion.span>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-slate-50 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600">Auto-folder ready</span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </MotionPanel>
  );
}

export function ClientGalleryMock() {
  return (
    <MotionPanel className="rounded-[1.75rem] border border-white/10 bg-white/[0.08] p-3 shadow-[0_24px_80px_rgba(15,23,42,0.4)] backdrop-blur-2xl" delay={0.1}>
      <div className="rounded-[1.3rem] bg-slate-950 p-3 text-white">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Client gallery</p>
            <p className="text-[11px] text-white/55">Tap to select, comment, and submit</p>
          </div>
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-medium text-cyan-200">Auto-save</span>
        </div>
        <GalleryGridMock />
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="text-[11px] text-white/70">18 selected</p>
          <button className="rounded-xl bg-primary px-3 py-2 text-[11px] font-medium text-white">Submit selection</button>
        </div>
      </div>
    </MotionPanel>
  );
}

export function ApprovalStatusMock() {
  const items = [
    { label: "Uploaded previews", state: "Done" },
    { label: "Client selections", state: "In progress" },
    { label: "Comments captured", state: "Live" },
    { label: "Ready folder", state: "Queued" },
  ];

  return (
    <MotionPanel className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 text-white shadow-[0_24px_80px_rgba(15,23,42,0.3)] backdrop-blur-xl" delay={0.12}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Approval workflow</p>
          <p className="text-xs text-white/55">Selection and approval status</p>
        </div>
        <ShieldCheck className="h-4 w-4 text-emerald-300" />
      </div>
      <div className="mt-4 space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5"
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 + index * 0.08 }}
          >
            <span className="text-sm">{item.label}</span>
            <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-medium text-white/70">{item.state}</span>
          </motion.div>
        ))}
      </div>
    </MotionPanel>
  );
}

export function FolderCreationMock() {
  const reduceMotion = useReducedMotion();
  const chips = [
    { text: "EMA_0241.CR3", x: -95, y: -20, delay: 0.05 },
    { text: "EMA_0245.CR3", x: 90, y: -10, delay: 0.12 },
    { text: "EMA_0259.CR3", x: -72, y: 48, delay: 0.18 },
    { text: "EMA_0267.CR3", x: 80, y: 42, delay: 0.24 },
  ];

  return (
    <MotionPanel className="rounded-[2rem] border border-border bg-white p-5 shadow-soft" delay={0.05}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Ready folder creation</p>
          <p className="text-xs text-muted-foreground">From selection to edit-ready folder</p>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">Automatic</span>
      </div>

      <div className="relative mt-5 flex min-h-[220px] items-center justify-center overflow-hidden rounded-[1.75rem] border border-slate-200 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08),transparent_40%),linear-gradient(to_bottom,#fafbff,#f4f7ff)] p-4">
        {chips.map((chip) => (
          <motion.span
            key={chip.text}
            className="absolute rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-[11px] font-medium text-indigo-700 shadow-lg shadow-indigo-100/40"
            initial={reduceMotion ? { opacity: 1, x: chip.x, y: chip.y } : { opacity: 0, x: chip.x * 0.2, y: chip.y * 0.2 }}
            whileInView={reduceMotion ? { opacity: 1, x: chip.x, y: chip.y } : { opacity: 1, x: chip.x, y: chip.y }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: chip.delay, ease: [0.16, 1, 0.3, 1] }}
          >
            {chip.text}
          </motion.span>
        ))}

        <motion.div
          className="relative z-10 flex h-28 w-32 items-center justify-center rounded-[1.6rem] border border-indigo-200 bg-white shadow-[0_16px_60px_rgba(99,102,241,0.2)]"
          initial={reduceMotion ? { scale: 1 } : { scale: 0.9, rotateX: 15, opacity: 0 }}
          whileInView={reduceMotion ? { scale: 1 } : { scale: 1, rotateX: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
        >
          <div className="text-center">
            <FolderOpen className="mx-auto h-7 w-7 text-primary" />
            <p className="mt-2 text-sm font-semibold text-slate-900">Ready folder</p>
          </div>
        </motion.div>

        <motion.div
          className="absolute bottom-5 left-5 rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg shadow-emerald-200/50"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
        >
          Ready for Editing
        </motion.div>
        <motion.div
          className="absolute bottom-5 right-5 rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg shadow-slate-300/50"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.95 }}
        >
          Ready for Printing
        </motion.div>
      </div>
    </MotionPanel>
  );
}

export function PainPointMock({
  title,
  solution,
  icon: Icon = MessageSquareWarning,
}: {
  title: string;
  solution: string;
  icon?: ComponentType<{ className?: string }>;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="[perspective:1000px]">
      <motion.div
        className="relative min-h-[220px] rounded-[1.8rem] border border-white/10 bg-white/[0.06] p-5 text-white shadow-[0_20px_70px_rgba(15,23,42,0.26)] backdrop-blur-xl [transform-style:preserve-3d]"
        initial={reduceMotion ? { opacity: 1, y: 0, rotateY: 0 } : { opacity: 0, y: 16, rotateY: 0 }}
        whileInView={reduceMotion ? { opacity: 1, y: 0, rotateY: 0 } : { opacity: 1, y: 0, rotateY: 0 }}
        whileHover={reduceMotion ? undefined : { rotateY: 180 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className="absolute inset-0 rounded-[1.8rem]"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <Icon className="h-5 w-5 text-white/75" />
              <span className="text-[10px] uppercase tracking-[0.24em] text-white/40">Pain point</span>
            </div>
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">Hover to see how Proofly removes this friction.</p>
            </div>
          </div>
        </div>
        <div
          className="absolute inset-0 rounded-[1.8rem]"
          style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}
        >
          <div className="flex h-full flex-col justify-between rounded-[1.8rem] border border-emerald-400/20 bg-emerald-500/10 p-5">
            <span className="text-[10px] uppercase tracking-[0.24em] text-emerald-200/70">Proofly solves it</span>
            <p className="mt-4 text-base font-medium leading-relaxed text-white">{solution}</p>
            <div className="flex items-center gap-2 text-sm text-emerald-200">
              <Check className="h-4 w-4" />
              Less confusion, faster delivery
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
