import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AnimatedMarkdown,
  markdownToDecodeText,
  maskDecodedText,
} from "@/components/chat/AnimatedMarkdown";
import { MarkdownResponse } from "@/components/chat/MarkdownResponse";

describe("assistant Markdown responses", () => {
  it("removes formatting syntax from the temporary decode text", () => {
    expect(markdownToDecodeText("## **Companies**\n\n- [Softtek](https://softtek.com)")).toBe(
      "Companies\n\n• Softtek",
    );
  });

  it("masks unrevealed characters without changing their occupied length", () => {
    const source = "Michel portfolio";
    const masked = maskDecodedText(source, 0, 0, 0);

    expect(Array.from(masked)).toHaveLength(Array.from(source).length);
    expect(masked).not.toBe(source);
    expect(masked.at(6)).toBe(" ");
  });

  it("renders supported Markdown instead of exposing formatting characters", () => {
    const { container } = render(
      <MarkdownResponse text={"**Michel**\n\n- Aybar Corp\n- Unibanca"} />,
    );

    expect(screen.getByText("Michel").tagName).toBe("STRONG");
    expect(screen.getByRole("list")).not.toBeNull();
    expect(container.textContent).not.toContain("**");
  });

  it("does not render raw HTML", () => {
    const { container } = render(
      <MarkdownResponse text={'<script>alert("xss")</script>\n\nSafe text'} />,
    );

    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText("Safe text")).not.toBeNull();
  });

  it("keeps a single selectable answer after the decode transition", async () => {
    vi.mocked(window.matchMedia).mockImplementation(
      (query) =>
        ({
          matches: true,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as MediaQueryList,
    );

    const { container } = render(<AnimatedMarkdown text="**Michel**" />);

    await waitFor(() => expect(screen.getByText("Michel").tagName).toBe("STRONG"));
    expect(container.textContent?.match(/Michel/g)).toHaveLength(1);
    expect(container.querySelector(".sr-only")).toBeNull();
  });
});
