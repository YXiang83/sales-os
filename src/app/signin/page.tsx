import { AuthForm } from "@/components/auth-form";

export default function SignInPage() {
  return <div className="container-narrow" style={{ paddingTop: 70, maxWidth: 420 }}>
    <div className="eyebrow">Sales Tracking OS</div><h1 style={{ fontSize: 34, margin: "8px 0" }}>继续跟进，别丢掉信号。</h1>
    <p className="muted" style={{ marginBottom: 24 }}>登录后从 Today 开始处理最重要的顾客。</p><AuthForm mode="signin"/>
  </div>;
}
