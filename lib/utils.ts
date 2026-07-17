import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Classnames helper alla shadcn — clsx + tailwind-merge per de-duplicare le classi conflict. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
