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
  headlineRole: "Computer Engineer",
  subtitleRole: "Web · Mobile · Cloud & AI",
  statusLabel: "Open to Software & Cloud Roles",
  summary:
    "Forward-thinking Computer Engineer specializing in modern web development, mobile applications, and cloud technologies. I build intelligent, scalable products with React, TypeScript, serverless architectures, and applied AI/ML for the era of ambient computing.",
  resumeUrl:
    "https://drive.google.com/file/d/17lEXXo8KHI_zRlFckyCg5Q2LUFczUlEq/view?usp=share_link",
  portfolioUrl: "https://sahil-bhandari.github.io/aboutme",
  pillars: [
    {
      id: "web",
      title: "Web Platforms",
      detail: "Component-driven React & TypeScript interfaces built for speed and clarity.",
      tags: ["React", "TypeScript", "Accessible UI"],
      tone: "lavender"
    },
    {
      id: "mobile",
      title: "Mobile Apps",
      detail: "Adaptive, responsive experiences across phones, foldables, and tablets.",
      tags: ["Mobile UX", "Cross-Device", "Fluid Motion"],
      tone: "sky"
    },
    {
      id: "cloud",
      title: "Cloud & Serverless",
      detail: "Scalable serverless workflows and clean deployment pipelines.",
      tags: ["Serverless", "Cloud Native", "CI/CD"],
      tone: "mint"
    },
    {
      id: "ai",
      title: "AI / ML & Ambient",
      detail: "Thoughtful AI integrations that make everyday software feel effortless.",
      tags: ["AI / ML", "Ambient UX", "Automation"],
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
