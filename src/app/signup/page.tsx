import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return <div className="container-narrow" style={{ paddingTop: 70, maxWidth: 420 }}>
    <div className="eyebrow">开始使用</div><h1 style={{ fontSize: 34, margin: "8px 0" }}>建立你的 Sales OS</h1>
    <p className="muted" style={{ marginBottom: 24 }}>首个注册账号会自动成为管理员。</p><AuthForm mode="signup"/>
  </div>;
}
