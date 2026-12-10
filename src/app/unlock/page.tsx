import { redirect } from "next/navigation";
import { UnlockForm } from "@/components/auth/UnlockForm";

export const dynamic = "force-dynamic";

export default function UnlockPage() {
  if (!process.env.APP_PASSCODE?.trim()) {
    redirect("/");
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <UnlockForm />
    </div>
  );
}
