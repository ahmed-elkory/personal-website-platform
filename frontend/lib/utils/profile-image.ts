export const DEFAULT_PROFILE_IMAGE_PATH =
  "/images/profile/default-avatar.svg";

export function getSafeProfileImagePath(
  value: string | null | undefined,
): string {
  const path = value?.trim();

  if (
    !path ||
    path.startsWith("//") ||
    path.includes("\\") ||
    path.includes("..") ||
    /[?#]/.test(path)
  ) {
    return DEFAULT_PROFILE_IMAGE_PATH;
  }

  const isLocalImage = path.startsWith("/images/");

  const isUploadedProfileImage =
    /^\/api\/public\/profile-images\/[0-9a-fA-F-]{36}\.(jpg|png)$/.test(
      path,
    );

  if (!isLocalImage && !isUploadedProfileImage) {
    return DEFAULT_PROFILE_IMAGE_PATH;
  }

  return path;
}