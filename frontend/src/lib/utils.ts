import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Junta classes; em caso de conflito no Tailwind, vale a última. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
