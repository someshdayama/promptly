import { renderHook } from "@testing-library/react";
import { useResumeEditor } from "@/hooks/useResumeEditor";
import { EXAMPLE_PROFILE } from "@/data/exampleProfile";
import type { ResumeData } from "@/types/resume";

const setup = (data: ResumeData = EXAMPLE_PROFILE) => {
  const onChange = jest.fn();
  const { result } = renderHook(() => useResumeEditor(data, onChange));
  return { result, onChange, last: () => onChange.mock.calls.at(-1)![0] as ResumeData };
};

describe("useResumeEditor", () => {
  it("is read-only without onChange", () => {
    const { result } = renderHook(() => useResumeEditor(EXAMPLE_PROFILE));
    expect(result.current.isEditable).toBe(false);
    expect(() => result.current.updateSummary("x")).not.toThrow();
  });

  it("updates one job field without touching the others or the input", () => {
    const { result, last } = setup();
    result.current.updateJobField(0, "position", "Lead");
    expect(last().experience[0].position).toBe("Lead");
    expect(last().experience[0].company).toBe(EXAMPLE_PROFILE.experience[0].company);
    expect(EXAMPLE_PROFILE.experience[0].position).not.toBe("Lead");
  });

  it("creates a blank job when the index is past the end", () => {
    const { result, last } = setup();
    const i = EXAMPLE_PROFILE.experience.length;
    result.current.updateJobBullet(i, 0, "Did a thing");
    expect(last().experience[i]).toMatchObject({ company: "", description: ["Did a thing"] });
  });

  it("splits date ranges on dash or 'to'", () => {
    const { result, last } = setup();
    result.current.handleJobDateBlur(0, "Jan 2020 – Mar 2022");
    expect(last().experience[0]).toMatchObject({ startDate: "Jan 2020", endDate: "Mar 2022" });
    result.current.handleEduDateBlur(0, "2015 to 2019");
    expect(last().education[0]).toMatchObject({ startDate: "2015", endDate: "2019" });
    result.current.handleJobDateBlur(0, "2021");
    expect(last().experience[0]).toMatchObject({ startDate: "2021", endDate: "" });
  });
});
