export interface HeroData {
  name: string;
  headline: string;
  subHeadline: string;
  availabilityText: string;
  showAvailability: boolean;
  stackLine: string;
  bio: string;
  portraitImageUrl: string;
}

export interface Pillar {
  title: string;
  text: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface AboutData {
  title: string;
  bio: string;
  bioSecondary: string;
  location: string;
  pillars: Pillar[];
  stats: StatItem[];
}

export type ProjectCategory = "Web Apps" | "AI & Data" | "Front End";

export interface Project {
  id: string;
  title: string;
  kind: string;
  flagship: boolean;
  category: ProjectCategory;
  accent: "cyan" | "violet";
  summary: string;
  problem: string;
  architecture: string;
  role: string;
  stack: string[];
  features: string[];
  github: string;
  liveUrl: string;
  imageUrl: string;
}

export interface ExperienceItem {
  period: string;
  title: string;
  org: string;
  description: string;
}

export interface Certificate {
  title: string;
  kind: string;
  issuer: string;
  date: string;
  image: string;
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface ContactData {
  email: string;
  github: string;
  linkedin: string;
  website: string;
  footerHeading: string;
  copyright: string;
}

export type Intensity = "High" | "Balanced" | "Low";

export interface PortfolioData {
  hero: HeroData;
  about: AboutData;
  projects: Project[];
  experience: ExperienceItem[];
  certificates: Certificate[];
  skills: SkillCategory[];
  contact: ContactData;
  appearance: { intensity3d: Intensity };
}
