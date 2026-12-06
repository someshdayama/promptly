import { ExperienceEntry, ResumeData, SkillGroup } from "@/types/resume";
import { normalizeUrl } from "@/utils/links";
import { parseSkillList } from "@/utils/skills";

type EducationEntry = ResumeData["education"][number];

const BLANK_JOB: ExperienceEntry = { company: "", position: "", startDate: "", endDate: "", description: [] };
const BLANK_EDU: EducationEntry = { institution: "", degree: "", startDate: "", endDate: "" };

/** Copy of `list` with the item at `index` (or a blank one) merged with `patch`. */
function patchAt<T extends object>(list: T[] | undefined, index: number, blank: T, patch: Partial<T>): T[] {
  const next = [...(list || [])];
  next[index] = { ...(next[index] || blank), ...patch };
  return next;
}

/** "2019 - 2022" or "2019 to 2022" → start and end. */
function splitDateRange(text: string) {
  const parts = text.split(/\s*[-–—]|\s+to\s+/i);
  return { startDate: parts[0]?.trim() || "", endDate: parts[1]?.trim() || "" };
}

export function useResumeEditor(data: ResumeData, onChange?: (updated: ResumeData) => void) {
  const isEditable = !!onChange;

  const updatePersonalInfo = (field: keyof NonNullable<ResumeData["personalInfo"]>, value: string) => {
    if (!onChange) return;
    const personalInfo = data.personalInfo || { fullName: "", email: "" };
    onChange({ ...data, personalInfo: { ...personalInfo, [field]: value } });
  };

  const updateSummary = (value: string) => {
    onChange?.({ ...data, summary: value });
  };

  const updateJobField = (index: number, field: string, value: string) => {
    onChange?.({ ...data, experience: patchAt(data.experience, index, BLANK_JOB, { [field]: value }) });
  };

  const updateJobBullet = (jobIndex: number, bulletIndex: number, value: string) => {
    if (!onChange) return;
    const bullets = [...((data.experience || [])[jobIndex]?.description || [])];
    bullets[bulletIndex] = value;
    onChange({ ...data, experience: patchAt(data.experience, jobIndex, BLANK_JOB, { description: bullets }) });
  };

  const updateEduField = (index: number, field: string, value: string) => {
    onChange?.({ ...data, education: patchAt(data.education, index, BLANK_EDU, { [field]: value }) });
  };

  const updateSkill = (index: number, value: string) => {
    if (!onChange) return;
    const skills = [...(data.skills || [])];
    skills[index] = value;
    onChange({ ...data, skills });
  };

  /**
   * In edit mode, clicking a profile link asks for a new URL instead of navigating.
   * An empty answer removes the link.
   */
  const handleLinkClick = (field: "linkedinUrl" | "portfolioUrl", label: string) => (e: React.MouseEvent) => {
    if (!isEditable) return;
    e.preventDefault();
    const currentUrl = data.personalInfo?.[field] || "";
    const newUrl = prompt(`Enter your ${label} URL (leave empty to remove):`, currentUrl);
    if (newUrl !== null) {
      const trimmed = newUrl.trim();
      updatePersonalInfo(field, trimmed ? normalizeUrl(trimmed) || currentUrl : "");
    }
  };

  const handleLinkedinClick = handleLinkClick("linkedinUrl", "LinkedIn");

  /** Renames the company on every role in a grouped company block in one update. */
  const updateCompanyForRoles = (indices: number[], value: string) => {
    if (!onChange) return;
    const updatedExp = [...(data.experience || [])];
    indices.forEach((i) => {
      if (updatedExp[i]) updatedExp[i] = { ...updatedExp[i], company: value };
    });
    onChange({ ...data, experience: updatedExp });
  };

  /** Updates the items of one skill group. Seeds explicit groups from `groups` (e.g. auto-grouped) if needed. */
  const updateSkillGroupItems = (groups: SkillGroup[], groupIndex: number, text: string) => {
    if (!onChange) return;
    const items = parseSkillList(text);
    const updatedGroups = groups
      .map((g, i) => (i === groupIndex ? { ...g, items } : g))
      .filter((g) => g.items.length > 0);
    onChange({
      ...data,
      skillGroups: updatedGroups,
      skills: updatedGroups.flatMap((g) => g.items),
    });
  };

  const updateSkillsFromText = (text: string) => {
    if (!onChange) return;
    onChange({ ...data, skills: parseSkillList(text), skillGroups: undefined });
  };

  const updateCertification = (index: number, value: string) => {
    if (!onChange) return;
    const certs = [...(data.certifications || [])];
    certs[index] = value.trim();
    onChange({ ...data, certifications: certs.filter(Boolean) });
  };

  const handleJobDateBlur = (index: number, text: string) => {
    onChange?.({ ...data, experience: patchAt(data.experience, index, BLANK_JOB, splitDateRange(text)) });
  };

  const handleEduDateBlur = (index: number, text: string) => {
    onChange?.({ ...data, education: patchAt(data.education, index, BLANK_EDU, splitDateRange(text)) });
  };

  return {
    isEditable,
    updatePersonalInfo,
    updateSummary,
    updateJobField,
    updateJobBullet,
    updateEduField,
    updateSkill,
    handleLinkedinClick,
    handleLinkClick,
    updateCompanyForRoles,
    updateSkillGroupItems,
    updateSkillsFromText,
    updateCertification,
    handleJobDateBlur,
    handleEduDateBlur,
  };
}
