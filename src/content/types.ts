export type ProjectId = 'vivi' | 'labs' | 'vric' | 'gsoft' | 'viquad' | 'ir';

export type BuildingKind = 'home' | 'showroom' | 'control' | 'tower' | 'office' | 'library' | 'court';

export type TabId = 'overview' | 'architecture' | 'code';

export const TABS: readonly TabId[] = ['overview', 'architecture', 'code'];

export type Category = 'Work' | 'Research' | 'Program' | 'Academic';

export type DiagramNode = { label: string; detail?: string };

export type Project = {
  id: ProjectId;
  building: Exclude<BuildingKind, 'home'>;
  category: Category;
  /** Short descriptor shown on the building label. */
  tagline: string;
  title: string;
  subtitle: string;
  period: string;
  role: string;
  /** 2–3 bullets on what I personally did; omitted when not yet known. */
  myRole?: string[];
  lessons?: string[];
  /** 2–4 sentences. */
  summary: string;
  /** 2–4 items. */
  highlights: { value: string; label: string }[];
  stack: string[];
  architecture: { rows: { nodes: DiagramNode[] }[]; notes: string[] };
  links: { label: string; url: string; note: string }[];
  /** Required when there is no public repository for the project itself. */
  codeNote?: string;
};

export type Profile = {
  name: string;
  title: string;
  tagline: string;
  location: string;
  summary: string[];
  education: { school: string; degree: string; period: string; gpa: string };
  skills: { group: string; items: string[] }[];
  contacts: { email: string; phone: string; linkedin: string; github: string };
  cvUrl: string;
};
