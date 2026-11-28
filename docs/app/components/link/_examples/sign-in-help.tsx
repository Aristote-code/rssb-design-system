import { Link } from "@/registry/ui/link";

export function SignInHelp() {
  return (
    <p className="text-caption-regular text-secondary">
      Forgot your PIN? <Link href="#reset-pin">Reset it with your national ID</Link>
    </p>
  );
}
