import {
  AudioLines,
  BookOpen,
  FileText,
  History,
  Languages,
  LayoutDashboard,
  ListTodo,
  LockKeyhole,
  MessageCircle,
  ScanEye,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { FeatureDefinition, NavigationItem } from "../types";

export const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
      { label: "AI assistant", path: "/assistant", icon: MessageCircle },
    ],
  },
  {
    label: "Explore tools",
    items: [
      { label: "Documents", path: "/documents", icon: FileText },
      { label: "Learning", path: "/learning", icon: BookOpen },
      { label: "Safety checker", path: "/security", icon: ShieldCheck },
      { label: "Translation", path: "/translation", icon: Languages },
      { label: "Vision", path: "/vision", icon: ScanEye },
      { label: "Voice", path: "/voice", icon: AudioLines },
    ],
  },
  {
    label: "Personal",
    items: [
      { label: "Tasks & planner", path: "/planner", icon: ListTodo },
      { label: "History", path: "/history", icon: History },
      { label: "Profile", path: "/profile", icon: UserRound },
      { label: "Settings", path: "/settings", icon: Settings },
      { label: "Privacy & security", path: "/privacy", icon: LockKeyhole },
    ],
  },
];

export const features: Record<string, FeatureDefinition> = {
  documents: {
    title: "Understand documents",
    eyebrow: "DOCUMENTS",
    description:
      "Turn dense files into clear takeaways, useful summaries, and answers you can actually use.",
    icon: FileText,
    inputLabel: "Add a document",
    inputPlaceholder: "Choose a file to explore it here",
    actionLabel: "Choose a document",
    examples: ["Summarize a report", "Explain a policy", "Find key dates"],
  },
  learning: {
    title: "Learn at your pace",
    eyebrow: "LEARNING",
    description:
      "Make a new idea easier to grasp with friendly explanations and thoughtful study prompts.",
    icon: BookOpen,
    inputLabel: "What would you like to learn?",
    inputPlaceholder: "e.g. Explain compound interest simply",
    actionLabel: "Explore this topic",
    examples: ["Break down a big idea", "Create a study plan", "Practice a concept"],
  },
  security: {
    title: "Check before you click",
    eyebrow: "SAFETY CHECKER",
    description:
      "Pause on suspicious messages and links. Review common warning signs before taking action.",
    icon: ShieldCheck,
    inputLabel: "Paste a message or link",
    inputPlaceholder: "Add text you'd like to review",
    actionLabel: "Review warning signs",
    examples: ["Unexpected delivery text", "A too-good-to-be-true offer", "Urgent account alert"],
  },
  translation: {
    title: "Find the right words",
    eyebrow: "TRANSLATION",
    description:
      "Draft a translation with the tone and context you need. Keep meaning, not just words.",
    icon: Languages,
    inputLabel: "Text to translate",
    inputPlaceholder: "Write or paste a short phrase",
    actionLabel: "Prepare translation",
    examples: ["A friendly greeting", "A work message", "Travel essentials"],
  },
  vision: {
    title: "Explore an image",
    eyebrow: "VISION",
    description:
      "The visual assistant is planned, but image analysis is not connected yet.",
    icon: ScanEye,
    inputLabel: "Choose an image",
    inputPlaceholder: "Select an image from your device",
    actionLabel: "Choose an image",
    examples: ["Describe a scene", "Read a sign", "Understand a chart"],
  },
  voice: {
    title: "Make space for your voice",
    eyebrow: "VOICE",
    description:
      "Voice conversations are part of the Daywise vision. Microphone access and transcription are not connected yet.",
    icon: AudioLines,
    inputLabel: "Voice assistant",
    inputPlaceholder: "Voice input isn't available yet",
    actionLabel: "Voice coming soon",
    examples: ["Capture a thought", "Ask hands-free", "Talk through an idea"],
  },
};
