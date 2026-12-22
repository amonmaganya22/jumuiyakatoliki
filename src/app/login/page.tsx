import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { LoginForm } from "@/app/login/login-form";
import { prisma } from "@/lib/prisma";

export default async function LoginPage() {
  if (await requireSession()) {
    redirect("/dashboard");
  }

  const outstations = await prisma.outstation.findMany({
    include: {
      zones: {
        include: { jumuiya: { select: { id: true, name: true } } },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <main className="auth-shell">
      <LoginForm
        hierarchy={outstations.map((outstation) => ({
          id: outstation.id,
          name: outstation.name,
          zones: outstation.zones.map((zone) => ({
            id: zone.id,
            name: zone.name,
            jumuiya: zone.jumuiya,
          })),
        }))}
      />
    </main>
  );
}
