import AuthForm from "@/components/AuthForm";

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <AuthForm mode="signup" />
    </main>
  );
}
