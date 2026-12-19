// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,

  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: true,
          defaultValue: "buyer",
          input: true,
        },
        phone: { type: "string", required: false, input: true },
        isVerified: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        farmName: { type: "string", required: false, input: true },
        district: { type: "string", required: false, input: true },
      },
    }),
    jwtClient(),
  ],

  fetchOptions: {
    credentials: "include", // always send the httpOnly session cookie
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;
