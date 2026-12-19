import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faGithub,
  faLinkedin,
  faHackerrank,
  faXing,
  faTwitter,
  faFacebook
} from "@fortawesome/free-brands-svg-icons";

export interface SocialProfile {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: IconDefinition;
  tier: "primary" | "secondary";
  pastelTint: string;
}

export interface EngineeringPillar {
  id: string;
  title: string;
  detail: string;
  tags: string[];
  tone: "lavender" | "sky" | "mint" | "peach";
}

export const PROFILE = {
  name: "Sahil Bhandari",
  initials: "SB",
  headlineRole: "Tech Lead",
  subtitleRole: "Web · Mobile · Cloud & AI",
  statusLabel: "Open to Tech Lead & Senior Roles",
  summary:
    "Tech Lead with 9+ years of experience building scalable web platforms, native and cross-platform mobile apps, and cloud-ready systems. Focused on React, TypeScript, Node.js, Kotlin, Android SDK, AWS/Azure, and practical AI-assisted workflows.",
  resumeUrl:
    "https://drive.google.com/file/d/17lEXXo8KHI_zRlFckyCg5Q2LUFczUlEq/view?usp=share_link",
  portfolioUrl: "https://sahil-bhandari.github.io/aboutme",
  pillars: [
    {
      id: "web",
      title: "Web Platforms",
      detail: "Scalable React, TypeScript & Node.js architectures built for speed and clarity.",
      tags: ["React", "TypeScript", "Redux"],
      tone: "lavender"
    },
    {
      id: "mobile",
      title: "Mobile Apps",
      detail: "Production Android & cross-platform apps engineered for smooth performance.",
      tags: ["Kotlin", "Android SDK", "Flutter"],
      tone: "sky"
    },
    {
      id: "cloud",
      title: "Cloud & Backend",
      detail: "Reliable APIs, cloud storage, SQL databases, and automated CI/CD releases.",
      tags: ["AWS S3", "Azure", "Docker"],
      tone: "mint"
    },
    {
      id: "ai",
      title: "AI & Delivery",
      detail: "Forward Deployed Engineering and AI-assisted workflows for rapid delivery.",
      tags: ["AI Workflows", "SQL", "CI/CD"],
      tone: "peach"
    }
  ] as EngineeringPillar[],
  socials: [
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "sahilumeshbhandari",
      href: "https://www.linkedin.com/in/sahilumeshbhandari/",
      icon: faLinkedin,
      tier: "primary",
      pastelTint: "#93c5fd"
    },
    {
      id: "github",
      label: "GitHub",
      handle: "@sahil-bhandari",
      href: "https://github.com/sahil-bhandari",
      icon: faGithub,
      tier: "primary",
      pastelTint: "#c4b5fd"
    },
    {
      id: "hackerrank",
      label: "HackerRank",
      handle: "@sahil_bhandari",
      href: "https://www.hackerrank.com/sahil_bhandari?hr_r=1",
      icon: faHackerrank,
      tier: "primary",
      pastelTint: "#86efac"
    },
    {
      id: "xing",
      label: "Xing",
      handle: "Sahil_Bhandari4",
      href: "https://www.xing.com/profile/Sahil_Bhandari4",
      icon: faXing,
      tier: "secondary",
      pastelTint: "#99f6e4"
    },
    {
      id: "twitter",
      label: "X / Twitter",
      handle: "@sahil_bhandari_",
      href: "https://twitter.com/sahil_bhandari_",
      icon: faTwitter,
      tier: "secondary",
      pastelTint: "#bae6fd"
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "saheel.supersoul",
      href: "https://www.facebook.com/saheel.supersoul",
      icon: faFacebook,
      tier: "secondary",
      pastelTint: "#fbcfe8"
    }
  ] as SocialProfile[]
};
