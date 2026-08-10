import type { AppRole } from "@/constants/roles";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
      phone: string | null;
      locale: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: AppRole;
    status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
    phone: string | null;
    locale: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: AppRole;
    status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
    phone: string | null;
    locale: string;
  }
}

declare module "@auth/core/types" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
      phone: string | null;
      locale: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: AppRole;
    status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
    phone: string | null;
    locale: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: AppRole;
    status: "ACTIVE" | "BLOCKED" | "PENDING_VERIFICATION" | "DELETED";
    phone: string | null;
    locale: string;
  }
}
