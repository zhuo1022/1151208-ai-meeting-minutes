import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "註冊｜AI會議紀錄小幫手" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
