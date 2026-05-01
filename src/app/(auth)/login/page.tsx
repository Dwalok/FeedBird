import { LoginPage } from "@/components/auth/LoginPage";
import { redirectIfAuthenticated } from "@/lib/auth/server";

export default async function LoginRoute() {
  await redirectIfAuthenticated();
  return <LoginPage />;
}
