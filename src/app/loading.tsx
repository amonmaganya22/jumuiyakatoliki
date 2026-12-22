import { CustomLoader } from "@/components/ui/CustomLoader";

export default function Loading() {
  return (
    <main className="auth-shell">
      <CustomLoader locale="sw" />
    </main>
  );
}
