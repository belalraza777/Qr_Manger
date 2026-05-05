import { cookies } from "next/headers";
export async function POST() {
  // Clear the auth cookie to log the user out.
  const cookieStore = await cookies();
  cookieStore.delete("token");

  return Response.json({
    statuscode: 200,
    success: true,
    data: null,
    message: "Logged out.",
  });
}
