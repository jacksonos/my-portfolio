import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { SectionReveal } from "@/components/terminal/SectionReveal";

describe("SectionReveal", () => {
  it("renders children", () => {
    const { getByText } = render(<SectionReveal>hello</SectionReveal>);
    expect(getByText("hello")).toBeInTheDocument();
  });
});
