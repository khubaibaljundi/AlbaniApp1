import { HalaqahProvider } from "@/lib/halaqah-store";

export default function HalaqahLayout({ children }: { children: React.ReactNode }) {
  return <HalaqahProvider>{children}</HalaqahProvider>;
}
