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
  description: string;
  pastelTint: string;
}

export interface EngineeringPillar {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  tone: "lavender" | "sky" | "mint" | "rose";
}

export const PROFILE = {
  name: "Sahil Bhandari",
  initials: "SB",
  headlineRole: "Computer Engineer",
  statusLabel: "Open to Software & Cloud Roles",
  roles: [
    "Computer Engineer",
    "React & TypeScript Developer",
    "Mobile & Cloud Architect",
    "AI / ML & Ambient Systems"
  ],
  summary:
    "Forward-thinking Computer Engineer specializing in modern web, mobile apps, and cloud technologies. Building scalable solutions with React, TypeScript, serverless architectures, and AI/ML integrations for the era of ambient computing.",
  resumeUrl:
    "https://drive.google.com/file/d/17lEXXo8KHI_zRlFckyCg5Q2LUFczUlEq/view?usp=share_link",
  portfolioUrl: "https://sahil-bhandari.github.io/aboutme",
  standards: ["React & TypeScript", "Mobile Apps", "Serverless Cloud", "AI / ML"],
  pillars: [
    {
      id: "web",
      index: "01",
      title: "Modern Web",
      subtitle: "React · TypeScript",
      description: "Component-driven interfaces with strict type safety and fluid 60fps UX.",
      highlights: ["React", "TypeScript", "a11y"],
      tone: "lavender"
    },
    {
      id: "mobile",
      index: "02",
      title: "Mobile Apps",
      subtitle: "Responsive · Touch-First",
      description: "Adaptive mobile experiences engineered cleanly across phones and foldables.",
      highlights: ["Mobile UI", "Adaptive", "Motion"],
      tone: "sky"
    },
    {
      id: "cloud",
      index: "03",
      title: "Cloud & Serverless",
      subtitle: "Elastic · Scalable",
      description: "Serverless APIs and cloud-native workflows built for resilient scaling.",
      highlights: ["Serverless", "Cloud", "CI/CD"],
      tone: "mint"
    },
    {
      id: "ai",
      index: "04",
      title: "AI / ML & Ambient",
      subtitle: "Intelligent · Context-Aware",
      description: "Practical AI/ML integrations blended seamlessly into everyday software.",
      highlights: ["AI / ML", "Ambient", "Automation"],
      tone: "rose"
    }
  ] as EngineeringPillar[],
  socials: [
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "in/sahilumeshbhandari",
      href: "https://www.linkedin.com/in/sahilumeshbhandari/",
      icon: faLinkedin,
      tier: "primary",
      description: "Career history & direct messaging",
      pastelTint: "#7dd3fc"
    },
    {
      id: "github",
      label: "GitHub",
      handle: "@sahil-bhandari",
      href: "https://github.com/sahil-bhandari",
      icon: faGithub,
      tier: "primary",
      description: "Repositories & engineering code",
      pastelTint: "#c4b5fd"
    },
    {
      id: "hackerrank",
      label: "HackerRank",
      handle: "@sahil_bhandari",
      href: "https://www.hackerrank.com/sahil_bhandari?hr_r=1",
      icon: faHackerrank,
      tier: "primary",
      description: "Algorithms & coding challenges",
      pastelTint: "#86efac"
    },
    {
      id: "xing",
      label: "Xing",
      handle: "Sahil_Bhandari4",
      href: "https://www.xing.com/profile/Sahil_Bhandari4",
      icon: faXing,
      tier: "secondary",
      description: "Professional network",
      pastelTint: "#99f6e4"
    },
    {
      id: "twitter",
      label: "X / Twitter",
      handle: "@sahil_bhandari_",
      href: "https://twitter.com/sahil_bhandari_",
      icon: faTwitter,
      tier: "secondary",
      description: "Tech updates",
      pastelTint: "#bae6fd"
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "saheel.supersoul",
      href: "https://www.facebook.com/saheel.supersoul",
      icon: faFacebook,
      tier: "secondary",
      description: "Social profile",
      pastelTint: "#fbcfe8"
    }
  ] as SocialProfile[]
};
