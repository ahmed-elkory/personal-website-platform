import { describe, expect, it } from "vitest";

import {
  DEFAULT_PROFILE_IMAGE_PATH,
  getSafeProfileImagePath,
} from "./profile-image";

describe("getSafeProfileImagePath", () => {

  it("accepts uploaded JPEG profile images", () => {
  const path =
    "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174000.jpg";

  expect(getSafeProfileImagePath(path)).toBe(path);
});

it("accepts uploaded PNG profile images", () => {
  const path =
    "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174000.png";

  expect(getSafeProfileImagePath(path)).toBe(path);
});

it("rejects invalid uploaded image paths", () => {
  expect(
    getSafeProfileImagePath(
      "/api/public/profile-images/invalid.jpg",
    ),
  ).toBe(DEFAULT_PROFILE_IMAGE_PATH);
});

  it("accepts a valid local image path", () => {
    expect(
      getSafeProfileImagePath("/images/profile/custom.png"),
    ).toBe("/images/profile/custom.png");
  });

  it("trims whitespace from a valid path", () => {
    expect(
      getSafeProfileImagePath("  /images/profile/custom.png  "),
    ).toBe("/images/profile/custom.png");
  });

  it.each([null, undefined, ""])(
    "returns the default image for empty values",
    (value) => {
      expect(getSafeProfileImagePath(value)).toBe(
        DEFAULT_PROFILE_IMAGE_PATH,
      );
    },
  );

  it.each([
    "https://example.com/image.png",
    "//example.com/image.png",
    "/images/../private/image.png",
    "/images\\profile\\custom.png",
    "/images/profile/custom.png?version=1",
    "/images/profile/custom.png#preview",
    "/public/image.png",
  ])("rejects an unsafe path: %s", (path) => {
    expect(getSafeProfileImagePath(path)).toBe(
      DEFAULT_PROFILE_IMAGE_PATH,
    );
  });
});