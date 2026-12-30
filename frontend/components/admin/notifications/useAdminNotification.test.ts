import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAdminNotification } from "./useAdminNotification";

describe("useAdminNotification", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a notification", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "success",
        message: "Profile saved.",
      });
    });

    expect(result.current.notification).toMatchObject({
      type: "success",
      message: "Profile saved.",
    });
  });

  it("automatically dismisses success after four seconds", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "success",
        message: "Saved.",
      });
    });

    act(() => {
      vi.advanceTimersByTime(3999);
    });

    expect(result.current.notification).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current.notification).toBeNull();
  });

  it("automatically dismisses errors after six seconds", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "error",
        message: "Operation failed.",
      });
    });

    act(() => {
      vi.advanceTimersByTime(6000);
    });

    expect(result.current.notification).toBeNull();
  });

  it("keeps loading notifications visible", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "loading",
        message: "Uploading...",
      });
    });

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(result.current.notification).not.toBeNull();
  });

  it("supports persistent notifications with duration zero", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "error",
        message: "Please select a PDF.",
        duration: 0,
      });
    });

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(result.current.notification).not.toBeNull();
  });

  it("allows manual dismissal", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "success",
        message: "Saved.",
      });
    });

    act(() => {
      result.current.dismissNotification();
    });

    expect(result.current.notification).toBeNull();
  });

  it("resets the timer when a new notification replaces the previous one", () => {
    const { result } = renderHook(() => useAdminNotification());

    act(() => {
      result.current.showNotification({
        type: "success",
        message: "First notification.",
      });
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    act(() => {
      result.current.showNotification({
        type: "success",
        message: "Second notification.",
      });
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.notification?.message).toBe(
      "Second notification.",
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.notification).toBeNull();
  });
});