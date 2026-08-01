import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Only this email can ever self-promote to professor.
const ALLOWED_PROFESSOR_EMAIL = "numanfahad88@gmail.com";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized - Please sign in first" }, { status: 401 });
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const email = user.emailAddresses[0]?.emailAddress;

  if (email !== ALLOWED_PROFESSOR_EMAIL) {
    return NextResponse.json({ error: "Not authorized to become professor" }, { status: 403 });
  }

  await client.users.updateUserMetadata(userId, {
    publicMetadata: { role: "professor" },
  });

  return NextResponse.json({ success: true, message: "Role updated to professor! Now go to /dashboard" });
}