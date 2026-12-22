import React, { useMemo, useState } from "react";
import "./WorkOS.css";

const initialApprovals = [
  { id: "APR-1042", title: "Monthly expense report", owner: "Finance team", risk: "Review required", detail: "A draft report is ready. No journal entries or payments will be posted." },
  { id: "APR-1043", title: "Dealer follow-up message", owner: "Operations team", risk: "External action", detail: "A message draft is waiting for a human review. Nothing has been sent." }
];

const initialActivity = [
  { time: "10:42 AM", title: "Sample MIS summary prepared", detail: "Synthetic demo data · read-only", type: "report" },
  { time: "10:18 AM", title: "RC follow-up task created", detail: "Sample record · no customer data", type: "task" },
  { time: "09:55 AM", title: "Approval policy checked", detail: "External actions require explicit approval", type: "security" }
];

const departments = [
  ["Operations & RTO", "RC tracking, dealer follow-ups, service tasks", "🚗"],
  ["Sales & CRM", "Leads, customer pipeline, quotations", "🤝"],
  ["Finance", "Expenses, receivables, draft reports", "₹"],
  ["HR & Workforce", "Attendance, leave, employee workflows", "👥"],
  ["Inventory & Procurement", "Stock, suppliers, purchase requests", "📦"],
  ["MIS & Analytics", "Natural-language reports and dashboards", "📊"],
  ["Projects & IT", "Tasks, milestones, service health", "🛠"],
  ["Documents & Communication", "Files, summaries and message drafts", "📄"]
];

function makePlan(request) {
  const clean = request.trim();
  return [
    { title: "Understand the request", detail: "Identify the department, requested outcome and required data scope." },
    { title: "Check access and data", detail: "Verify company, branch, department and role permissions before reading records." },
    { title: "Prepare a preview", detail: clean ? "Create a proposed workflow for: “" + clean + "”" : "Prepare a preview of the requested work." },
    { title: "Request approval if needed", detail: "Pause before deletion, bulk edits, payments, payroll, external messages or other sensitive actions." },
    { title: "Show the result", detail: "Return a clear summary, affected-record count and audit reference after execution." }
  ];
}

export default function WorkOS() {
  const [request, setRequest] = useState("");
  const [plan, setPlan] = useState(null);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [reviewed, setReviewed] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [tasks, setTasks] = useState([
    { id: "WK-201", title: "Review pending RC records", department: "Operations & RTO", status: "In progress" },
    { id: "WK-202", title: "Prepare weekly lead summary", department: "Sales & CRM", status: "Draft" },
    { id: "WK-203", title: "Check attendance exceptions", department: "HR & Workforce", status: "Needs review" }
  ]);
  const [notice, setNotice] = useState("");
  const pending = useMemo(() => approvals.filter(item => !reviewed.includes(item.id)).length, [approvals, reviewed]);

  const preparePlan = event => {
    event.preventDefault();
    if (!request.trim()) return;
    setPlan(makePlan(request));
    setActiveTab("assistant");
    setNotice("A local demo plan was prepared. No AI model, company database or external service was called.");
  };

  const addDemoTask = () => {
    const title = request.trim();
    if (!title) {
      setNotice("पहले ऊपर अपना काम लिखें।");
      return;
    }
    setTasks(current => [{ id: "DEMO-" + (current.length + 1), title, department: "Unassigned", status: "Local draft" }, ...current]);
    setNotice("Task केवल इस demo screen में जोड़ा गया है; किसी employee को assign नहीं हुआ।");
    setRequest("");
    setActiveTab("tasks");
  };

  return (
    <section className="workos-page">
      <div className="workos-hero">
        <div className="workos-hero-copy">
          <span className="workos-kicker">SHIVASHA · COMPANY OPERATING SYSTEM</span>
          <h2>काम बताइए। WorkOS उसे व्यवस्थित करेगा।</h2>
          <p>Hindi या English में निर्देश दें। लक्ष्य है कि Excel formulas, SQL या coding याद किए बिना रोज़ का company work किया जा सके।</p>
        </div>
        <div className="workos-hero-mark" aria-hidden="true">✦</div>
      </div>

      <div className="workos-prototype-alert" role="status">
        <strong>Prototype mode · Sample data only</strong>
        <span>अभी कोई company database, live AI model, employee account या external messaging connected नहीं है। यहाँ की गतिविधियाँ demo हैं, वास्तविक company actions नहीं।</span>
      </div>

      <div className="workos-command-card">
        <div className="workos-section-heading">
          <div><span className="workos-kicker">NATURAL LANGUAGE WORKSPACE</span><h3>आज कौन-सा काम करवाना है?</h3></div>
          <span className="workos-online-dot">● Demo</span>
        </div>
        <form onSubmit={preparePlan}>
          <label className="workos-sr-only" htmlFor="workos-request">Describe your company task</label>
          <textarea id="workos-request" value={request} onChange={event => setRequest(event.target.value)} placeholder="उदाहरण: इस महीने की RC pending list बनाकर dealership के हिसाब से report तैयार करो…" rows={3}/>
          <div className="workos-command-actions">
            <span>आप सामान्य भाषा में लिख सकते हैं</span>
            <button type="submit" disabled={!request.trim()}>✦ Plan this work</button>
          </div>
        </form>
        {notice && <p className="workos-notice" role="status">{notice}</p>}
      </div>

      <div className="workos-tabs" role="tablist" aria-label="WorkOS sections">
        {[["overview","Overview"],["assistant","Work assistant"],["tasks","My tasks"],["approvals","Approvals"],["activity","Activity"]].map(([key,label]) => (
          <button type="button" role="tab" aria-selected={activeTab === key} className={activeTab === key ? "selected" : ""} onClick={() => setActiveTab(key)} key={key}>{label}{key === "approvals" && pending > 0 ? " · " + pending : ""}</button>
        ))}
      </div>

      {activeTab === "overview" && <>
        <div className="workos-metrics">
          <article><span>Open tasks</span><strong>{tasks.length}</strong><small>Local demo tasks</small></article>
          <article><span>Pending approvals</span><strong>{pending}</strong><small>Sample requests only</small></article>
          <article><span>Departments</span><strong>{departments.length}</strong><small>Planned coverage</small></article>
        </div>
        <div className="workos-content-grid">
          <section className="workos-panel">
            <div className="workos-panel-heading"><div><h3>All departments</h3><p>One workspace, modular business functions</p></div><span>8 domains</span></div>
            <div className="workos-departments">{departments.map(([name,description,icon]) => <article key={name}><span className="workos-dept-icon">{icon}</span><div><strong>{name}</strong><p>{description}</p></div><span className="workos-arrow">›</span></article>)}</div>
          </section>
          <section className="workos-panel workos-side-panel">
            <div className="workos-panel-heading"><div><h3>WorkOS principles</h3><p>Automation with control</p></div></div>
            <ul className="workos-principles"><li><b>Read & prepare</b><span>AI can summarize and draft within permitted access.</span></li><li><b>Preview before change</b><span>Show affected records and expected results first.</span></li><li><b>Approval for risk</b><span>Payments, payroll, deletion and external messages need approval.</span></li><li><b>Complete audit trail</b><span>Record who requested, approved and performed each action.</span></li></ul>
          </section>
        </div>
      </>}

      {activeTab === "assistant" && <section className="workos-panel workos-plan-panel">
        <div className="workos-panel-heading"><div><h3>Work plan preview</h3><p>Illustrative workflow only—not an AI execution result</p></div><span className="workos-draft-tag">Draft</span></div>
        {plan ? <><div className="workos-request-echo"><small>Your request</small><p>{request || "Request captured for preview"}</p></div><ol className="workos-plan-list">{plan.map((step,index) => <li key={step.title}><span>{index + 1}</span><div><strong>{step.title}</strong><p>{step.detail}</p></div></li>)}</ol><div className="workos-approval-note">Execution is disabled in this prototype. Real execution will require authenticated identity, tenant permissions, approved tools and policy checks.</div></> : <div className="workos-empty">अपना काम ऊपर लिखें और “Plan this work” दबाएँ। यहाँ उसके steps और approval boundaries दिखाई देंगे।</div>}
      </section>}

      {activeTab === "tasks" && <section className="workos-panel">
        <div className="workos-panel-heading"><div><h3>My work queue</h3><p>Example tasks stored only in this screen's local state</p></div><button type="button" className="workos-secondary" onClick={addDemoTask}>＋ Add demo task</button></div>
        <div className="workos-task-list">{tasks.map(task => <article key={task.id}><div><strong>{task.title}</strong><p>{task.id} · {task.department}</p></div><span>{task.status}</span></article>)}</div>
      </section>}

      {activeTab === "approvals" && <section className="workos-panel">
        <div className="workos-panel-heading"><div><h3>Approval inbox</h3><p>Nothing is sent, posted or paid from this prototype.</p></div><span className="workos-draft-tag">{pending} pending</span></div>
        {approvals.map(item => <article className={"workos-approval-row" + (reviewed.includes(item.id) ? " is-reviewed" : "")} key={item.id}><div><small>{item.id} · {item.owner}</small><strong>{item.title}</strong><p>{item.detail}</p><span>{item.risk}</span></div><button type="button" className="workos-secondary" disabled={reviewed.includes(item.id)} onClick={() => setReviewed(current => [...current,item.id])}>{reviewed.includes(item.id) ? "Reviewed (demo)" : "Mark reviewed"}</button></article>)}
      </section>}

      {activeTab === "activity" && <section className="workos-panel">
        <div className="workos-panel-heading"><div><h3>Recent activity</h3><p>Sample audit timeline · no production events</p></div></div>
        <div className="workos-activity-list">{initialActivity.map((item,index) => <article key={item.title}><span className="workos-activity-dot">{index + 1}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div><time>{item.time}</time></article>)}</div>
      </section>}
    </section>
  );
}
