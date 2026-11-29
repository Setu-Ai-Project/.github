import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import UnlockCelebration from "./UnlockCelebration";

// SparkCard uses next/image; a plain <img> is enough in tests.
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
}));

const CELEBRATION = { id: "skill-s5", message: "You unlocked Hallucination Hunt!" };

describe("UnlockCelebration", () => {
  it("renders nothing when there is nothing to celebrate", () => {
    const { container } = render(<UnlockCelebration celebration={null} onDismiss={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows Spark with the message and dismisses by id", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<UnlockCelebration celebration={CELEBRATION} onDismiss={onDismiss} />);

    expect(screen.getByText("You unlocked Hallucination Hunt!")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss Spark" }));
    expect(onDismiss).toHaveBeenCalledWith("skill-s5");
  });
});
