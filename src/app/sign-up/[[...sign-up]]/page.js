import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <SignUp />
      </div>
    </main>
  );
}
