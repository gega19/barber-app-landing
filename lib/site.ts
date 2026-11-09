/** Public origin used by metadata. Set NEXT_PUBLIC_SITE_URL for each deployment. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://bartopve.vercel.app"
).replace(/\/+$/, "");
