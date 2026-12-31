import type { LoginFormValues } from "@/lib/validations/auth.schema";

type LoginResponse =
  | { success: true; data: { user: { name: string; role: string } } }
  | { success: false; message: string };

export async function loginUser(
  values: LoginFormValues,
): Promise<LoginResponse> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/login`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    },
  );
  return res.json();
}
