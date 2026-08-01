import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardRouter() {
  const { sessionClaims } = await auth();
  
  // Read the role we saved in Clerk public metadata
  const role = (sessionClaims?.metadata as { role?: string })?.role || 'student';

  // Automatically redirect based on user role
  if (role === 'professor') {
    redirect('/professor');
  } else {
    redirect('/student');
  }
}