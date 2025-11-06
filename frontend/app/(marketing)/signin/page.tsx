import AuthForm from "@/components/AuthForm";

export default function SignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6 pt-[96px]">
      <AuthForm mode="signin" />
    </main>
  );
}
