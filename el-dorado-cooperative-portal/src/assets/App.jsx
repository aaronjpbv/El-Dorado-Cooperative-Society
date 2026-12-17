import { useState } from "react";
import "./assets/App.css";

const roles = [
  "Member",
  "Member Services",
  "Verification Officer",
  "Approving Officer",
  "Finance Officer",
  "Manager",
  "Auditor",
  "System Administrator",
];

const memberNavigation = [
  ["Overview", "⌂"],
  ["Withdrawals", "↓"],
  ["My Requests", "▤"],
  ["Personal Information", "♙"],
  ["Banking Details", "▣"],
  ["Identification", "◇"],
  ["Membership Termination", "↪"],
  ["Registration", "+"],
];

const staffNavigation = [
  ["Overview", "⌂"],
  ["Request Queue", "▤"],
  ["Member Records", "♙"],
  ["Change Requests", "◇"],
  ["Reports", "▥"],
  ["Audit Trail", "◷"],
  ["Role Management", "⚙"],
];

const permissions = {
  "Member Services": [
    "Overview",
    "Request Queue",
    "Member Records",
    "Change Requests",
  ],
  "Verification Officer": [
    "Overview",
    "Request Queue",
    "Member Records",
    "Change Requests",
  ],
  "Approving Officer": [
    "Overview",
    "Request Queue",
    "Member Records",
  ],
  "Finance Officer": [
    "Overview",
    "Request Queue",
    "Reports",
  ],
  Manager: [
    "Overview",
    "Request Queue",
    "Member Records",
    "Change Requests",
    "Reports",
    "Audit Trail",
  ],
  Auditor: [
    "Overview",
    "Request Queue",
    "Reports",
    "Audit Trail",
  ],
  "System Administrator": [
    "Overview",
    "Role Management",
    "Audit Trail",
  ],
};

const reasons = [
  "Prefer not to say",
  "Personal Expenses",
  "Financial Difficulties",
  "Emergency Expenses",
  "Dissatisfaction with Services",
  "Better Financial Benefits Elsewhere",
  "Retirement",
  "Relocation",
  "Other",
];

const initialRequests = [
  {
    id: "WD-1042",
    type: "Savings Withdrawal",
    amount: 1500,
    date: "2026-11-24",
    status: "Submitted",
    reason: "Personal Expenses",
    account: "4821",
  },
  {
    id: "WD-1036",
    type: "Shares Withdrawal",
    amount: 750,
    date: "2026-11-19",
    status: "Verified",
    reason: "Personal Expenses",
    account: "4821",
  },
  {
    id: "WD-1018",
    type: "Savings Withdrawal",
    amount: 2000,
    date: "2026-11-05",
    status: "Paid",
    reason: "Personal Expenses",
    account: "4821",
  },
];

const initialProfile = {
  name: "Jordan Alexander",
  email: "jordan@example.test",
  phone: "868-555-0100",
  address: "Demo Address, Trinidad",
  employment: "Employed",
  bank: "Example Bank",
  account: "00004821",
  accountHolder: "Jordan Alexander",
  accountType: "Savings",
};

function formatMoney(amount) {
  if (amount === null) return "Pending Settlement";

  return `TT$${Number(amount).toLocaleString("en-TT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function Field({ label, children }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {subtitle && <p className="panel-subtitle">{subtitle}</p>}
      {children}
    </section>
  );
}

function Status({ status }) {
  const type = ["Paid", "Approved", "Verified"].includes(status)
    ? "success"
    : status === "Rejected"
    ? "rejected"
    : "pending";

  return (
    <span className={`status ${type}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

function App() {
  // Frontend demonstration only.
  // Real authentication and authorization must be enforced by Laravel.

  const [role, setRole] = useState("Member");
  const [page, setPage] = useState("Overview");
  const [requests, setRequests] = useState(initialRequests);
  const [profile, setProfile] = useState(initialProfile);
  const [changes, setChanges] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [notification, setNotification] = useState("");
  const [showBalance, setShowBalance] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [withdrawalType, setWithdrawalType] =
    useState("Savings Withdrawal");
  const [expandedRequest, setExpandedRequest] = useState(null);

  const isMember = role === "Member";

  const navigation = isMember
    ? memberNavigation
    : staffNavigation.filter(([name]) =>
        permissions[role]?.includes(name)
      );

  const pendingRequests = requests.filter(
    (request) =>
      !["Paid", "Rejected"].includes(request.status)
  );

  function navigate(destination) {
    setPage(destination);
    setSidebarOpen(false);
    setNotification("");
    setSearch("");
    setFilter("All");
    setExpandedRequest(null);
  }

  function changeRole(newRole) {
    setRole(newRole);
    navigate("Overview");
  }

  function addAuditLog(action) {
    setAuditLogs((previous) => [
      {
        id: crypto.randomUUID(),
        role,
        action,
        date: new Date().toLocaleString(),
      },
      ...previous,
    ]);
  }

  function submitWithdrawal(event, termination = false) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const request = {
      id: `WD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      type: termination
        ? "Membership Termination"
        : data.get("type"),
      amount: termination ? null : Number(data.get("amount")),
      date: new Date().toISOString().slice(0, 10),
      status: "Submitted",
      reason: data.get("reason"),
      notes: data.get("notes"),
      account: profile.account.slice(-4),
    };

    setRequests((previous) => [request, ...previous]);

    addAuditLog(`Request ${request.id} submitted`);

    navigate("My Requests");

    setNotification(
      `Your request ${request.id} was submitted successfully.`
    );
  }

  function submitChange(event, kind) {
    event.preventDefault();

    const data = Object.fromEntries(
      new FormData(event.currentTarget)
    );

    const change = {
      id: `CH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      kind,
      data,
      status: "Pending Verification",
      submittedBy: role,
    };

    setChanges((previous) => [change, ...previous]);

    addAuditLog(`${kind} amendment submitted`);

    setNotification(
      "Your information has been submitted for verification."
    );
  }

  function verifyChange(change) {
    if (
      role !== "Verification Officer" ||
      change.submittedBy === role ||
      change.status !== "Pending Verification"
    ) {
      return;
    }

    if (change.kind !== "Identification") {
      setProfile((previous) => ({
        ...previous,
        ...change.data,
      }));
    }

    if (change.kind === "Banking Details") {
      setRequests((previous) =>
        previous.map((request) =>
          ["Paid", "Rejected"].includes(request.status)
            ? request
            : {
                ...request,
                status: "Bank Recheck Required",
              }
        )
      );

      addAuditLog("Pending withdrawals require banking recheck");
    }

    setChanges((previous) =>
      previous.map((item) =>
        item.id === change.id
          ? { ...item, status: "Verified" }
          : item
      )
    );

    addAuditLog(`${change.id} verified`);

    setNotification("Member information verified.");
  }

  function getActions(request) {
    if (
      role === "Member Services" &&
      request.status === "Submitted"
    ) {
      return [["Review", "Under Review"]];
    }

    if (
      role === "Verification Officer" &&
      request.status === "Under Review"
    ) {
      return [["Verify", "Verified"]];
    }

    if (
      role === "Verification Officer" &&
      request.status === "Bank Recheck Required"
    ) {
      return [["Recheck Bank", "Verified"]];
    }

    const canApprove =
      request.amount !== null &&
      request.status === "Verified" &&
      (
        (role === "Approving Officer" &&
          request.amount <= 5000) ||
        (role === "Manager" &&
          request.amount > 5000 &&
          request.amount <= 25000)
      );

    if (canApprove) {
      return [
        ["Approve", "Approved"],
        ["Reject", "Rejected"],
      ];
    }

    if (
      role === "Finance Officer" &&
      request.status === "Approved"
    ) {
      return [["Record Demo Payment", "Paid"]];
    }

    return [];
  }

  function updateRequest(request, status) {
    if (!getActions(request).some((action) => action[1] === status)) {
      return;
    }

    setRequests((previous) =>
      previous.map((item) =>
        item.id === request.id
          ? {
              ...item,
              status,
              account:
                item.status === "Bank Recheck Required"
                  ? profile.account.slice(-4)
                  : item.account,
            }
          : item
      )
    );

    addAuditLog(`${request.id}: ${request.status} → ${status}`);

    setNotification(`${request.id} updated to ${status}.`);
  }

  const filteredRequests = requests.filter((request) => {
    const matchesSearch = `${request.id} ${request.type}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || request.status === filter;

    return matchesSearch && matchesFilter;
  });

  function renderRequestTable(items, staff = false) {
    return (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Request</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              {staff && <th>Action</th>}
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {items.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                staff={staff}
              />
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan={staff ? 6 : 5} className="empty">
                  No matching requests.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function RequestRow({ request, staff }) {
    return (
      <>
        <tr>
          <td>
            <div className="transaction-name">
              <span className="transaction-icon">↓</span>

              <div>
                <strong>{request.type}</strong>
                <small>{request.id}</small>
              </div>
            </div>
          </td>

          <td className="amount">
            {formatMoney(request.amount)}
          </td>

          <td>{request.date}</td>

          <td>
            <Status status={request.status} />
          </td>

          {staff && (
            <td>
              {getActions(request).length === 0
                ? "—"
                : getActions(request).map(([label, status]) => (
                    <button
                      key={status}
                      className="small-button"
                      onClick={() =>
                        updateRequest(request, status)
                      }
                    >
                      {label}
                    </button>
                  ))}
            </td>
          )}

          <td>
            <button
              className="icon-button"
              aria-label={`View details for ${request.id}`}
              onClick={() =>
                setExpandedRequest(
                  expandedRequest === request.id
                    ? null
                    : request.id
                )
              }
            >
              ›
            </button>
          </td>
        </tr>

        {expandedRequest === request.id && (
          <tr>
            <td colSpan={staff ? 6 : 5}>
              <div className="request-details">
                <p>Reason: {request.reason}</p>
                <p>Bank account ending: {request.account}</p>
                {request.notes && <p>Notes: {request.notes}</p>}
                {request.amount === null && (
                  <p>Final settlement calculation required.</p>
                )}
                {request.amount > 25000 && (
                  <p>Additional authorization required.</p>
                )}
              </div>
            </td>
          </tr>
        )}
      </>
    );
  }

  function renderMemberDashboard() {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">YOUR FINANCIAL HOME</span>

            <h1>
              Welcome back, {profile.name.split(" ")[0]}.
            </h1>

            <p>
              Manage your finances and membership in one place.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("Withdrawals")}
          >
            + New Request
          </button>
        </div>

        <div className="account-grid">
          <article className="balance-card">
            <div className="balance-top">
              <span>Total Savings Balance</span>

              <button
                className="balance-toggle"
                onClick={() => setShowBalance(!showBalance)}
              >
                {showBalance ? "Hide" : "Show"}
              </button>
            </div>

            <h2>
              {showBalance
                ? formatMoney(24850)
                : "TT$ •••••••"}
            </h2>

            <div className="balance-bottom">
              <div>
                <small>MEMBERSHIP NUMBER</small>
                <strong>ED-004218</strong>
              </div>

              <span className="active-member">
                ● Active Member
              </span>
            </div>
          </article>

          <article className="metric-card">
            <span className="metric-icon green">▥</span>
            <p>Share Capital</p>
            <h2>
              {showBalance
                ? formatMoney(8500)
                : "TT$ ••••"}
            </h2>
            <small>Current illustrative balance</small>
          </article>

          <article className="metric-card">
            <span className="metric-icon amber">◷</span>
            <p>Pending Requests</p>
            <h2>{pendingRequests.length}</h2>

            <button
              className="text-button"
              onClick={() => navigate("My Requests")}
            >
              Track Requests →
            </button>
          </article>
        </div>

        <div className="section-heading">
          <h2>Quick Actions</h2>
          <p>Convenient access to your membership services.</p>
        </div>

        <div className="quick-actions">
          {[
            ["Withdrawals", "↓", "Request funds"],
            ["Banking Details", "▣", "Manage your bank account"],
            ["Personal Information", "♙", "Update your profile"],
          ].map(([name, icon, description]) => (
            <button
              key={name}
              className="quick-card"
              onClick={() => navigate(name)}
            >
              <span className="metric-icon">{icon}</span>

              <div>
                <strong>{name}</strong>
                <small>{description}</small>
              </div>

              <span className="chevron">›</span>
            </button>
          ))}
        </div>

        <Panel
          title="Recent Requests"
          subtitle="Monitor the progress of your latest submissions."
        >
          {renderRequestTable(requests.slice(0, 4))}

          <button
            className="text-button"
            onClick={() => navigate("My Requests")}
          >
            View All Requests →
          </button>
        </Panel>
      </>
    );
  }

  function renderStaffDashboard() {
    const metrics = [
      ["Open Requests", pendingRequests.length],
      [
        "Awaiting Verification",
        requests.filter((request) =>
          ["Under Review", "Bank Recheck Required"].includes(
            request.status
          )
        ).length,
      ],
      [
        "Awaiting Approval",
        requests.filter((request) =>
          request.status === "Verified"
        ).length,
      ],
      [
        "Awaiting Payment",
        requests.filter((request) =>
          request.status === "Approved"
        ).length,
      ],
    ];

    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">
              COOPERATIVE OPERATIONS
            </span>

            <h1>{role} Dashboard</h1>

            <p>
              Manage responsibilities and monitor member requests.
            </p>
          </div>
        </div>

        <div className="staff-grid">
          {metrics.map(([label, value]) => (
            <article className="metric-card" key={label}>
              <span className="metric-icon">▤</span>
              <p>{label}</p>
              <h2>{value}</h2>
              <small>Current demo activity</small>
            </article>
          ))}
        </div>

        <Panel title="Approval Workflow">
          <div className="workflow">
            {[
              "Submitted",
              "Under Review",
              "Verified",
              "Approved",
              "Paid",
            ].map((status, index) => (
              <div className="workflow-step" key={status}>
                <span>{index + 1}</span>
                <strong>{status}</strong>
                <small>
                  {
                    requests.filter(
                      (request) => request.status === status
                    ).length
                  }{" "}
                  requests
                </small>
              </div>
            ))}
          </div>
        </Panel>

        {permissions[role]?.includes("Request Queue") && (
          <Panel title="Recent Member Requests">
            {renderRequestTable(requests, true)}
          </Panel>
        )}
      </>
    );
  }

  function renderWithdrawal(termination = false) {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">MEMBER SERVICES</span>

            <h1>
              {termination
                ? "Membership Termination"
                : "Request Withdrawal"}
            </h1>

            <p>
              Submit a request for review by authorized officers.
            </p>
          </div>
        </div>

        <div className="form-layout">
          <Panel title="Request Information">
            <form
              className="form-grid"
              onSubmit={(event) =>
                submitWithdrawal(event, termination)
              }
            >
              {!termination && (
                <>
                  <Field label="Withdrawal Type">
                    <select
                      name="type"
                      value={withdrawalType}
                      onChange={(event) =>
                        setWithdrawalType(event.target.value)
                      }
                    >
                      <option>Savings Withdrawal</option>
                      <option>Shares Withdrawal</option>
                    </select>
                  </Field>

                  <Field label="Amount (TTD)">
                    <input
                      type="number"
                      name="amount"
                      min="0.01"
                      max={
                        withdrawalType === "Savings Withdrawal"
                          ? 24850
                          : 8500
                      }
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </Field>
                </>
              )}

              <Field label="Reason for Request">
                <select name="reason">
                  {reasons.map((reason) => (
                    <option key={reason}>{reason}</option>
                  ))}
                </select>
              </Field>

              <Field label="Verified Bank Account">
                <input
                  value={`${profile.bank} •••• ${profile.account.slice(-4)}`}
                  readOnly
                />
              </Field>

              <div className="full-width">
                <Field label="Additional Information">
                  <textarea
                    name="notes"
                    placeholder="Provide any additional information..."
                    maxLength={500}
                    rows={5}
                  />
                </Field>
              </div>

              <label className="checkbox-field full-width">
                <input type="checkbox" required />
                I confirm that this is a fictional demo request.
              </label>

              <div className="form-actions full-width">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate("Overview")}
                >
                  Cancel
                </button>

                <button className="primary-button">
                  Submit Request →
                </button>
              </div>
            </form>
          </Panel>

          <Panel title="What Happens Next?">
            <ol className="process-list">
              <li>Your request is submitted.</li>
              <li>An officer reviews your information.</li>
              <li>Your details are independently verified.</li>
              <li>Authorization is obtained.</li>
              <li>Finance processes the payment.</li>
            </ol>

            <div className="information-box">
              Submitting a request does not automatically
              transfer money. Final settlement and eligibility
              must be confirmed by the cooperative society.
            </div>
          </Panel>
        </div>
      </>
    );
  }

  function renderRequests() {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">REQUEST MANAGEMENT</span>
            <h1>{page}</h1>
            <p>Monitor requests and their current status.</p>
          </div>
        </div>

        <Panel title="All Requests">
          <div className="filters">
            <input
              placeholder="Search by reference or request type..."
              aria-label="Search requests"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              aria-label="Filter requests by status"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              {[
                "All",
                "Submitted",
                "Under Review",
                "Bank Recheck Required",
                "Verified",
                "Approved",
                "Paid",
                "Rejected",
              ].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          {renderRequestTable(filteredRequests, !isMember)}
        </Panel>
      </>
    );
  }

  function renderProfile() {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">MEMBERSHIP PROFILE</span>
            <h1>{page}</h1>
            <p>Keep your membership information up to date.</p>
          </div>
        </div>

        <Panel title={page}>
          <form
            key={page}
            className="form-grid"
            onSubmit={(event) => submitChange(event, page)}
          >
            {page === "Personal Information" && (
              <>
                <Field label="Full Name">
                  <input
                    name="name"
                    defaultValue={profile.name}
                    required
                  />
                </Field>

                <Field label="Email Address">
                  <input
                    type="email"
                    name="email"
                    defaultValue={profile.email}
                    required
                  />
                </Field>

                <Field label="Phone Number">
                  <input
                    type="tel"
                    name="phone"
                    defaultValue={profile.phone}
                    required
                  />
                </Field>

                <Field label="Residential Address">
                  <input
                    name="address"
                    defaultValue={profile.address}
                    required
                  />
                </Field>

                <Field label="Employment Status">
                  <select
                    name="employment"
                    defaultValue={profile.employment}
                  >
                    <option>Employed</option>
                    <option>Self-employed</option>
                    <option>Unemployed</option>
                    <option>Retired</option>
                  </select>
                </Field>
              </>
            )}

            {page === "Banking Details" && (
              <>
                <Field label="Bank Name">
                  <input
                    name="bank"
                    defaultValue={profile.bank}
                    required
                  />
                </Field>

                <Field label="Account Holder">
                  <input
                    name="accountHolder"
                    defaultValue={profile.accountHolder}
                    required
                  />
                </Field>

                <Field label="Current Verified Account">
                  <input
                    value={`•••• ${profile.account.slice(-4)}`}
                    readOnly
                  />
                </Field>

                <Field label="New Fictional Account Number">
                  <input
                    name="account"
                    inputMode="numeric"
                    pattern="[0-9]{4,30}"
                    placeholder="Enter fictional digits only"
                    required
                  />
                </Field>

                <Field label="Account Type">
                  <select
                    name="accountType"
                    defaultValue={profile.accountType}
                  >
                    <option>Savings</option>
                    <option>Current</option>
                    <option>Chequing</option>
                  </select>
                </Field>
              </>
            )}

            {page === "Identification" && (
              <>
                <Field label="Identification Type">
                  <select name="idType">
                    <option>National ID Card</option>
                    <option>Passport</option>
                    <option>Driver's Permit</option>
                  </select>
                </Field>

                <Field label="Fictional Identification Number">
                  <input name="idNumber" required />
                </Field>

                <Field label="Expiration Date">
                  <input type="date" name="expiry" />
                </Field>

                <div className="upload-area full-width">
                  <span>◇</span>
                  <h3>Identification Document</h3>
                  <p>
                    Secure document upload will be enabled
                    when the Laravel backend is implemented.
                  </p>
                </div>
              </>
            )}

            <div className="information-box full-width">
              Changes must be verified before becoming effective.
              Banking changes require pending withdrawals to be
              reviewed again.
            </div>

            <div className="form-actions full-width">
              <button className="primary-button">
                Submit for Verification
              </button>
            </div>
          </form>
        </Panel>

        <Panel title="Recent Information Amendments">
          {changes.length === 0 && (
            <p>No amendments have been submitted.</p>
          )}

          {changes.map((change) => (
            <div className="change-row" key={change.id}>
              <div>
                <strong>{change.kind}</strong>
                <small>{change.id}</small>
              </div>

              <Status status={change.status} />
            </div>
          ))}
        </Panel>
      </>
    );
  }

  function renderRegistration() {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">MEMBER ONBOARDING</span>
            <h1>Register for Membership Services</h1>
            <p>Complete your member information.</p>
          </div>
        </div>

        <Panel title="Membership Registration">
          <form
            className="form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              event.currentTarget.reset();

              addAuditLog("Demo registration submitted");

              setNotification(
                "Demo registration submitted. No real account was created."
              );
            }}
          >
            {[
              ["Full Name", "name", "text"],
              ["Membership Number (if applicable)", "memberNo", "text"],
              ["Email Address", "email", "email"],
              ["Phone Number", "phone", "tel"],
              ["Date of Birth", "dob", "date"],
              ["Residential Address", "address", "text"],
              ["Bank Name", "bank", "text"],
              ["Account Holder", "accountHolder", "text"],
              ["Fictional Bank Account Number", "account", "text"],
            ].map(([label, name, type]) => (
              <Field key={name} label={label}>
                <input
                  name={name}
                  type={type}
                  required={name !== "memberNo"}
                />
              </Field>
            ))}

            <Field label="Identification Type">
              <select name="idType">
                <option>National ID Card</option>
                <option>Passport</option>
                <option>Driver's Permit</option>
              </select>
            </Field>

            <Field label="Fictional Identification Number">
              <input name="idNumber" required />
            </Field>

            <Field label="Account Type">
              <select name="accountType">
                <option>Savings</option>
                <option>Current</option>
                <option>Chequing</option>
              </select>
            </Field>

            <label className="checkbox-field full-width">
              <input type="checkbox" required />
              I confirm that the information entered is fictional.
            </label>

            <div className="form-actions full-width">
              <button className="primary-button">
                Submit Registration
              </button>
            </div>
          </form>
        </Panel>
      </>
    );
  }

  function renderChanges() {
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">MEMBER VERIFICATION</span>
            <h1>Information Change Requests</h1>
            <p>Review proposed amendments to member records.</p>
          </div>
        </div>

        <Panel title="Pending Amendments">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Type</th>
                  <th>Proposed Information</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {changes.map((change) => (
                  <tr key={change.id}>
                    <td>{change.id}</td>
                    <td>{change.kind}</td>

                    <td>
                      {Object.entries(change.data).map(
                        ([key, value]) => (
                          <div key={key}>
                            {key}:{" "}
                            {key === "account" ||
                            key === "idNumber"
                              ? `•••• ${value.slice(-4)}`
                              : value}
                          </div>
                        )
                      )}
                    </td>

                    <td>
                      <Status status={change.status} />
                    </td>

                    <td>
                      {role === "Verification Officer" &&
                      change.status === "Pending Verification" &&
                      change.submittedBy !== role ? (
                        <button
                          className="small-button"
                          onClick={() => verifyChange(change)}
                        >
                          Verify
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}

                {changes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty">
                      No pending amendments.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </>
    );
  }

  function renderReports() {
    const exits = requests.filter(
      (request) => request.type === "Membership Termination"
    );

    const paidTotal = requests
      .filter((request) => request.status === "Paid")
      .reduce((total, request) => total + (request.amount || 0), 0);

    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow">BUSINESS INTELLIGENCE</span>
            <h1>Management Reports</h1>
            <p>Monitor cooperative membership and financial activity.</p>
          </div>
        </div>

        <div className="staff-grid">
          <article className="metric-card">
            <p>Total Requests</p>
            <h2>{requests.length}</h2>
          </article>

          <article className="metric-card">
            <p>Processed Withdrawals</p>
            <h2>{formatMoney(paidTotal)}</h2>
          </article>

          <article className="metric-card">
            <p>Membership Termination Requests</p>
            <h2>{exits.length}</h2>
          </article>
        </div>

        <Panel title="Reasons for Membership Termination">
          {exits.length === 0 && (
            <p>No termination requests submitted.</p>
          )}

          {reasons.map((reason) => {
            const count = exits.filter(
              (request) => request.reason === reason
            ).length;

            if (!count) return null;

            return (
              <div className="report-row" key={reason}>
                <span>{reason}</span>

                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(count / exits.length) * 100}%`,
                    }}
                  />
                </div>

                <strong>{count}</strong>
              </div>
            );
          })}
        </Panel>
      </>
    );
  }

  function renderAuditTrail() {
    return (
      <Panel
        title="System Audit Trail"
        subtitle="Activity recorded during this demonstration."
      >
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date and Time</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td>{log.date}</td>
                  <td>{log.role}</td>
                  <td>{log.action}</td>
                </tr>
              ))}

              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={3} className="empty">
                    No activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    );
  }

  function renderRoleManagement() {
    return (
      <Panel
        title="Role and Permission Management"
        subtitle="Proposed role permissions. Read-only demonstration."
      >
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Accessible Modules</th>
              </tr>
            </thead>

            <tbody>
              {roles.map((item) => (
                <tr key={item}>
                  <td><strong>{item}</strong></td>

                  <td>
                    {(item === "Member"
                      ? memberNavigation.map(([name]) => name)
                      : permissions[item]
                    ).join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    );
  }

  function renderMemberRecords() {
    return (
      <Panel title="Member Records">
        <div className="member-record">
          <div className="profile-avatar">JA</div>

          <h2>{profile.name}</h2>
          <p>ED-004218 · Active Member</p>

          <div className="record-details">
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Phone:</strong> {profile.phone}</p>
            <p><strong>Address:</strong> {profile.address}</p>
            <p><strong>Bank:</strong> {profile.bank}</p>
            <p>
              <strong>Account:</strong> ••••{" "}
              {profile.account.slice(-4)}
            </p>
          </div>
        </div>
      </Panel>
    );
  }

  function renderPage() {
    switch (page) {
      case "Overview":
        return isMember
          ? renderMemberDashboard()
          : renderStaffDashboard();

      case "Withdrawals":
        return renderWithdrawal();

      case "Membership Termination":
        return renderWithdrawal(true);

      case "My Requests":
      case "Request Queue":
        return renderRequests();

      case "Personal Information":
      case "Banking Details":
      case "Identification":
        return renderProfile();

      case "Registration":
        return renderRegistration();

      case "Change Requests":
        return renderChanges();

      case "Member Records":
        return renderMemberRecords();

      case "Reports":
        return renderReports();

      case "Audit Trail":
        return renderAuditTrail();

      case "Role Management":
        return renderRoleManagement();

      default:
        return null;
    }
  }

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">ED</div>

          <div>
            <h2>EL DORADO</h2>
            <small>COOPERATIVE SOCIETY</small>
          </div>
        </div>

        <div className="workspace">
          <div className="workspace-icon">▣</div>

          <div>
            <strong>
              {isMember ? "Member Banking" : "Staff Workspace"}
            </strong>
            <small>{isMember ? "Personal Account" : role}</small>
          </div>
        </div>

        <p className="nav-heading">
          {isMember ? "MEMBER SERVICES" : "OPERATIONS"}
        </p>

        <nav>
          {navigation.map(([name, icon]) => (
            <button
              key={name}
              className={`nav-link ${
                page === name ? "active" : ""
              }`}
              onClick={() => navigate(name)}
            >
              <span className="nav-icon">{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <strong>Need Assistance?</strong>
            <small>Contact Member Services</small>
          </div>

          <button
            className="nav-link"
            onClick={() => {
              navigate("Overview");
              setNotification(
                "Demo environment: no real login session is connected."
              );
            }}
          >
            <span className="nav-icon">↪</span>
            End Demo Session
          </button>

          <small>© El Dorado Cooperative Society</small>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>

            <span>
              {isMember ? "Members Portal" : "Staff Portal"}
            </span>

            <span>›</span>
            <strong>{page}</strong>
          </div>

          <div className="header-actions">
            <div className="role-selector">
              <label htmlFor="demo-role">DEMO ROLE</label>

              <select
                id="demo-role"
                value={role}
                onChange={(event) =>
                  changeRole(event.target.value)
                }
              >
                {roles.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
              onClick={() =>
                setNotification(
                  `${pendingRequests.length} open requests in the demo.`
                )
              }
            >
              ♧
              <span />
            </button>

            <div className="avatar">
              {isMember
                ? "JA"
                : role
                    .split(" ")
                    .map((word) => word[0])
                    .slice(0, 2)
                    .join("")}
            </div>
          </div>
        </header>

        <main className="main-content">
          <div className="demo-banner">
            ◇ <strong>Demonstration Environment</strong>
            <span>
              Fictional data only. No live Sage connection.
            </span>
          </div>

          {notification && (
            <div className="notification-banner" role="status">
              <span>✓ {notification}</span>

              <button
                aria-label="Dismiss notification"
                onClick={() => setNotification("")}
              >
                ×
              </button>
            </div>
          )}

          {renderPage()}

          <footer>
            <span>El Dorado Cooperative Society</span>
            <span>Members Portal · 2026</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App; 