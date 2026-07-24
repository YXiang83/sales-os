"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")); const password = String(form.get("password"));
    if (mode === "signup") {
      const response = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (!response.ok) { setError((await response.json()).error); setLoading(false); return; }
    }
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) { setError("邮箱或密码不正确"); setLoading(false); return; }
    router.push("/"); router.refresh();
  }
  return <form className="card stack" onSubmit={submit}>
    <label><span className="label">邮箱</span><input className="input" name="email" type="email" inputMode="email" autoComplete="email" required /></label>
    <label><span className="label">密码</span><input className="input" name="password" type="password" minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} required /></label>
    {error && <div role="alert" style={{ color: "#ff9caa", fontSize: 14 }}>{error}</div>}
    <button className="btn btn-primary" disabled={loading}>{loading ? "处理中…" : mode === "signin" ? "登录" : "建立账号"}</button>
    <div className="muted" style={{ textAlign: "center", fontSize: 14 }}>
      {mode === "signin" ? <>还没有账号？ <Link href="/signup" style={{ color: "#8eaff7" }}>注册</Link></> : <>已有账号？ <Link href="/signin" style={{ color: "#8eaff7" }}>登录</Link></>}
    </div>
  </form>;
}
