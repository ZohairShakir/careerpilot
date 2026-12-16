import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminSessionCookieName, verifyAdminSession } from "../../../lib/admin-session";
import { supabaseRequest } from "../../../lib/supabase";
import type { RoadmapOrder } from "../../../lib/roadmap";

export const dynamic = "force-dynamic";

export default async function RoadmapsAdminPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const session = (await cookies()).get(adminSessionCookieName())?.value;
  if (!await verifyAdminSession(session)) redirect("/admin/login?error=session&next=/admin/roadmaps");
  const orders = await supabaseRequest<RoadmapOrder[]>("roadmap_orders?select=*&order=created_at.desc&limit=100") || [];
  const message = (await searchParams).message;
  return <main className="dashboard">
    <header className="dashboard-header"><div><span className="wordmark"><span className="mark">✦</span>career pilot</span><h1>Personalised roadmaps</h1></div><div className="dashboard-actions"><Link href="/admin/analytics">Analytics</Link><Link href="/bundles/job-search">View website ↗</Link><form action="/api/admin/logout" method="post"><button className="dashboard-logout" type="submit">Sign out</button></form></div></header>
    {message ? <p className="admin-roadmap-message" role="status">{message === "delivered" ? "Roadmap email sent successfully." : message === "status" ? "Roadmap marked in progress." : "Roadmap PDF uploaded and marked completed."}</p> : null}
    <section className="dashboard-section"><h2>Orders and fulfilment</h2><p className="admin-roadmap-intro">Review questionnaire answers, download resumes, upload completed PDFs and send delivery emails after payment.</p><div className="dashboard-table-wrap"><table className="data-table admin-roadmap-table"><thead><tr><th>Customer</th><th>Answers</th><th>Payment</th><th>Status</th><th>Fulfilment</th></tr></thead><tbody>{orders.length ? orders.map(order => <tr key={order.id}><td><strong>{order.name}</strong><br /><a href={`mailto:${order.email}`}>{order.email}</a><br /><small>{order.order_reference}</small>{order.linkedin_url ? <><br /><a href={order.linkedin_url} target="_blank" rel="noreferrer">LinkedIn ↗</a></> : null}</td><td><details><summary>View questionnaire</summary><dl className="admin-roadmap-answers">{Object.entries(order.answers || {}).map(([key, value]) => <div key={key}><dt>{key.replaceAll(/([A-Z])/g, " $1")}</dt><dd>{String(value || "—")}</dd></div>)}</dl>{order.additional_context ? <p><b>Additional context:</b> {order.additional_context}</p> : null}</details>{order.resume_path ? <a className="admin-roadmap-file" href={`/api/admin/roadmaps/${order.id}/resume`}>Download resume</a> : <span className="admin-roadmap-muted">No resume</span>}</td><td>₹{(order.amount / 100).toFixed(0)}<br /><small>{order.razorpay_payment_id || "Pending payment"}</small></td><td><span className={`admin-roadmap-status is-${order.status}`}>{order.status.replaceAll("_", " ")}</span></td><td><form className="admin-roadmap-upload" action={`/api/admin/roadmaps/${order.id}`} method="post" encType="multipart/form-data"><input type="hidden" name="action" value="upload" /><input type="file" name="file" accept="application/pdf" required /><button type="submit">Upload completed PDF</button></form>{order.status === "completed" ? <form action={`/api/admin/roadmaps/${order.id}`} method="post"><input type="hidden" name="action" value="deliver" /><button type="submit" className="admin-roadmap-deliver">Send delivery email</button></form> : null}{order.delivery_error ? <small className="admin-roadmap-error">{order.delivery_error}</small> : null}</td></tr>) : <tr><td className="empty-row" colSpan={5}>No personalised roadmap orders yet.</td></tr>}</tbody></table></div></section>
  </main>;
}
