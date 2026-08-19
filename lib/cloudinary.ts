import { v2 as cloudinary } from "cloudinary";

// Root folder for ALL assets in this project — never hardcode this elsewhere
export const CLOUDINARY_ROOT_FOLDER = "kadowarni";

export function getUserFolder(userId: string): string {
  return `${CLOUDINARY_ROOT_FOLDER}/${userId}`;
}

// Configure cloudinary (server-side only)
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };
