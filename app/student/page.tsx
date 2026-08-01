import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import StudentPortal from "./StudentPortal";

export default async function StudentPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  return <StudentPortal />;
}