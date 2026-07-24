import { PageHeader } from "@/components/page-header";
import { SignOutButton } from "@/components/signout-button";
import { requireUser } from "@/lib/session";
export default async function More(){const user=await requireUser();return <div className="container-narrow"><PageHeader eyebrow="Settings" title="More" subtitle="账号与系统资料"/><div className="card stack"><div><div className="muted">账号</div><b>{user.email}</b></div><div><div className="muted">Role</div><span className="tag">{user.role}</span></div><SignOutButton/></div></div>}
