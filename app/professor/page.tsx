import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ProfessorDashboard from "./ProfessorDashboard";

export default async function ProfessorPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const role = (user.publicMetadata as { role?: string })?.role || "student";

  if (role !== "professor") {
    redirect("/student");
  }

  return <ProfessorDashboard />;
}