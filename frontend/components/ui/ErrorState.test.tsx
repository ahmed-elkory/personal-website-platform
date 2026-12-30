import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ErrorState from "./ErrorState";

describe("ErrorState", () => {
  const defaultProps = {
    title: "Something went wrong",
    description: "An unexpected error occurred.",
    locale: "en" as const,
  };

  it("renders the title and description", () => {
    render(<ErrorState {...defaultProps} />);

    expect(
      screen.getByRole("heading", {
        name: "Something went wrong",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("An unexpected error occurred."),
    ).toBeInTheDocument();
  });

  it("uses alert role by default", () => {
    render(<ErrorState {...defaultProps} />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("supports status role", () => {
    render(<ErrorState {...defaultProps} role="status" />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("sets English language and left-to-right direction", () => {
    const { container } = render(<ErrorState {...defaultProps} />);

    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(container.firstElementChild).toHaveAttribute("dir", "ltr");
  });

  it("sets Arabic language and right-to-left direction", () => {
    const { container } = render(
      <ErrorState {...defaultProps} locale="ar" />,
    );

    expect(container.firstElementChild).toHaveAttribute("lang", "ar");
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
  });

  it("renders the retry button when configured", () => {
    render(
      <ErrorState
        {...defaultProps}
        retryLabel="Try again"
        onRetry={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });

  it("calls onRetry when the retry button is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ErrorState
        {...defaultProps}
        retryLabel="Try again"
        onRetry={onRetry}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not render the retry button without its label", () => {
    render(
      <ErrorState
        {...defaultProps}
        onRetry={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the home link when configured", () => {
    render(
      <ErrorState
        {...defaultProps}
        homeLabel="Back home"
        homeHref="/en"
      />,
    );

    expect(
      screen.getByRole("link", { name: "Back home" }),
    ).toHaveAttribute("href", "/en");
  });

  it("does not render the home link without both required props", () => {
    const { rerender } = render(
      <ErrorState {...defaultProps} homeHref="/en" />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    rerender(
      <ErrorState {...defaultProps} homeLabel="Back home" />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not render action buttons when no actions are configured", () => {
    render(<ErrorState {...defaultProps} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});