import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import AdminNotification from "./AdminNotification";

import type { AdminNotification as NotificationData } from "./useAdminNotification";

describe("AdminNotification", () => {
  const notification: NotificationData = {
    id: 1,
    type: "success",
    message: "Profile saved successfully.",
  };

  it("renders a success notification", () => {
    render(
      <AdminNotification
        notification={notification}
        locale="en"
        onDismiss={vi.fn()}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Profile saved successfully.",
    );
  });

  it("uses alert role for errors", () => {
    render(
      <AdminNotification
        notification={{ ...notification, type: "error" }}
        locale="en"
        onDismiss={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("sets English language and direction", () => {
    const { container } = render(
      <AdminNotification
        notification={notification}
        locale="en"
        onDismiss={vi.fn()}
      />,
    );

    expect(container.firstElementChild).toHaveAttribute("lang", "en");
    expect(container.firstElementChild).toHaveAttribute("dir", "ltr");
  });

  it("sets Arabic language and direction", () => {
    const { container } = render(
      <AdminNotification
        notification={notification}
        locale="ar"
        onDismiss={vi.fn()}
      />,
    );

    expect(container.firstElementChild).toHaveAttribute("lang", "ar");
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
  });

  it("supports manual dismissal", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <AdminNotification
        notification={notification}
        locale="en"
        onDismiss={onDismiss}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" }),
    );

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("supports a custom dismissal label", () => {
    render(
      <AdminNotification
        notification={notification}
        locale="en"
        onDismiss={vi.fn()}
        dismissLabel="Close"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Close" }),
    ).toBeInTheDocument();
  });

  it("renders nothing when there is no notification", () => {
    const { container } = render(
      <AdminNotification
        notification={null}
        locale="en"
        onDismiss={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});