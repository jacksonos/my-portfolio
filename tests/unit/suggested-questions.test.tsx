import { act, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { SuggestedQuestions } from "@/components/chat/SuggestedQuestions";

describe("SuggestedQuestions", () => {
  afterEach(() => vi.useRealTimers());

  it("finishes its exit transition before submitting the selected question", () => {
    vi.useFakeTimers();
    const onPick = vi.fn();

    render(
      <NextIntlClientProvider
        locale="en"
        messages={{ hero: { suggestedQuestions: ["Question one", "Question two"] } }}
      >
        <SuggestedQuestions onPick={onPick} />
      </NextIntlClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Question one" }));

    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Question one" }).hasAttribute("disabled")).toBe(
      true,
    );

    act(() => vi.advanceTimersByTime(300));

    expect(onPick).toHaveBeenCalledOnce();
    expect(onPick).toHaveBeenCalledWith("Question one");
  });
});

describe("conversation reset transition", () => {
  afterEach(() => vi.useRealTimers());

  it("waits for the exit animation before clearing the conversation", () => {
    vi.useFakeTimers();
    const reset = vi.fn();
    Element.prototype.scrollTo = vi.fn();

    render(
      <NextIntlClientProvider
        locale="en"
        messages={{
          hero: { placeholder: "ask me anything", suggestedQuestions: [] },
          chat: { title: "Ask me anything", reset: "reset conversation" },
        }}
      >
        <ChatPanel
          messages={[
            { role: "user", content: "Hello" },
            { role: "assistant", content: "Hi", source: "scripted" },
          ]}
          status="idle"
          send={vi.fn()}
          reset={reset}
        />
      </NextIntlClientProvider>,
    );

    expect(screen.getByLabelText("1 msg")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "reset conversation" }));

    expect(screen.getByLabelText("0 msg")).not.toBeNull();
    expect(reset).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(259));
    expect(reset).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(reset).toHaveBeenCalledOnce();
  });
});
