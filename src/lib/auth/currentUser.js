import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDb } from "@/lib/database/mongodb";
import User from "@/lib/models/User";

export async function getCurrentUser() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const clerkUser = await currentUser();

  if (!clerkUser) {
    return null;
  }

  await connectDb();

  return User.findOneAndUpdate(
    { clerkId: userId },
    {
      $set: {
        name: [clerkUser.firstName, clerkUser.lastName]
          .filter(Boolean)
          .join(" "),
        email: clerkUser.primaryEmailAddress?.emailAddress || "",
        image: clerkUser.imageUrl || "",
      },
      $setOnInsert: {
        role: "USER",
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );
}
