import React, { useEffect, useState } from "react";
import "./App.css";

export default function App() {
    const [page, setPage] = useState("login");
    const [user, setUser] = useState(null);

    const handleLogin = (username) => {
        setUser({ name: username || "Student" });
        setPage("dashboard");
    };

    const handleLogout = () => {
        setUser(null);
        setPage("login");
    };

    return (
        <div className="app-container">
            {page === "login" && <Login onLogin={handleLogin} />}
            {page === "dashboard" && user && (
                <Dashboard
                    user={user}
                    onLogout={handleLogout}
                    onNavigate={(p) => setPage(p)}
                />
            )}
            {page === "file" && user && (
                <FileComplaint onBack={() => setPage("dashboard")} user={user} />
            )}
            {page === "track" && user && (
                <TrackStatus onBack={() => setPage("dashboard")} user={user} />
            )}
        </div>
    );
}

/* ------------------------- Login ------------------------- */
function Login({ onLogin }) {
    const [username, setUsername] = useState("");

    return (
        <div className="card">
            <h1>Campus Grievance Portal</h1>
            <input
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
            <input type="password" placeholder="Password" />
            <button
                onClick={() => onLogin(username || "Student")}
                className="block-button primary"
            >
                Login
            </button>
            <p
                style={{
                    textAlign: "center",
                    marginTop: "10px",
                    color: "#2563eb",
                    cursor: "pointer",
                }}
            >
                Forgot Password?
            </p>
        </div>
    );
}

/* ------------------------- Dashboard (Tabs) ------------------------- */
function Dashboard({ user, onLogout, onNavigate }) {
    const [tab, setTab] = useState("home");
    return (
        <div className="card">
            <div className="top-row">
                <div>
                    <strong>Welcome, {user.name}</strong>
                </div>
                <div className="top-actions">
                    <button className="secondary" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </div>

            <nav className="tabs">
                <button
                    className={tab === "home" ? "tab active" : "tab"}
                    onClick={() => setTab("home")}
                >
                    Home
                </button>
                <button
                    className={tab === "file" ? "tab active" : "tab"}
                    onClick={() => {
                        // go to file page for full form
                        onNavigate("file");
                    }}
                >
                    File Complaint
                </button>
                <button
                    className={tab === "track" ? "tab active" : "tab"}
                    onClick={() => onNavigate("track")}
                >
                    Track Status
                </button>
                <button
                    className={tab === "my" ? "tab active" : "tab"}
                    onClick={() => setTab("my")}
                >
                    My Complaints
                </button>
                <button
                    className={tab === "notif" ? "tab active" : "tab"}
                    onClick={() => setTab("notif")}
                >
                    Notifications
                </button>
                <button
                    className={tab === "profile" ? "tab active" : "tab"}
                    onClick={() => setTab("profile")}
                >
                    Profile
                </button>
            </nav>

            <div style={{ marginTop: 16 }}>
                {tab === "home" && (
                    <HomeQuickActions onFile={() => onNavigate("file")} onTrack={() => onNavigate("track")} />
                )}
                {tab === "my" && <MyComplaints />}
                {tab === "notif" && <Notifications />}
                {tab === "profile" && <Profile user={user} />}
            </div>
        </div>
    );
}

/* ---------- Home quick actions ---------- */
function HomeQuickActions({ onFile, onTrack }) {
    return (
        <>
            <h2>Quick Actions</h2>
            <button onClick={onFile} className="block-button success">
                File New Complaint
            </button>
            <button onClick={onTrack} className="block-button warning">
                Track Complaint Status
            </button>

            <h3 style={{ marginTop: 18 }}>Recent Complaints</h3>
            <ul>
                <li>
                    #123 Hostel WiFi issue - <span style={{ color: "red" }}>Pending</span>
                </li>
                <li>
                    #124 Mess Food Quality - <span style={{ color: "green" }}>Resolved</span>
                </li>
            </ul>
        </>
    );
}

/* ------------------------- File Complaint (full form) ------------------------- */
function FileComplaint({ onBack, user }) {
    const categories = [
        "-- Select Category --",
        "Academic",
        "Hostel",
        "Mess",
        "Transport",
        "Harassment",
        "Other",
    ];
    const [category, setCategory] = useState(categories[0]);
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [anon, setAnon] = useState(false);
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState("");
    const [message, setMessage] = useState("");
    const [draftId, setDraftId] = useState(null);

    // Save draft to localStorage
    const saveDraft = () => {
        const draft = {
            id: Date.now(),
            category,
            title,
            desc,
            anon,
            fileName,
            createdAt: new Date().toISOString(),
        };
        localStorage.setItem("grievance_draft", JSON.stringify(draft));
        setDraftId(draft.id);
        setMessage("Draft saved locally.");
        setTimeout(() => setMessage(""), 2000);
    };

    // Load draft if any
    useEffect(() => {
        const d = localStorage.getItem("grievance_draft");
        if (d) {
            const parsed = JSON.parse(d);
            setCategory(parsed.category || categories[0]);
            setTitle(parsed.title || "");
            setDesc(parsed.desc || "");
            setAnon(parsed.anon || false);
            setFileName(parsed.fileName || "");
            setDraftId(parsed.id || null);
        }
    }, []);

    const handleFile = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        setFileName(f.name);
    };

    const submitComplaint = () => {
        if (category === categories[0]) {
            setMessage("Please select a category.");
            return;
        }
        if (!title.trim()) {
            setMessage("Complaint title is required.");
            return;
        }

        const complaints = JSON.parse(localStorage.getItem("grievance_list") || "[]");
        const newC = {
            id: "G" + Date.now().toString().slice(-6),
            category,
            title,
            desc,
            anon,
            fileName,
            status: "Filed",
            createdAt: new Date().toISOString(),
            user: anon ? "Anonymous" : user.name,
        };
        complaints.unshift(newC);
        localStorage.setItem("grievance_list", JSON.stringify(complaints));

        // clear draft if was saved
        localStorage.removeItem("grievance_draft");

        setMessage("Complaint submitted successfully (saved locally).");
        // reset
        setCategory(categories[0]);
        setTitle("");
        setDesc("");
        setFile(null);
        setFileName("");
        setAnon(false);
        setTimeout(() => setMessage(""), 2500);
    };

    return (
        <div className="card">
            <div className="top-row">
                <h2>File a New Complaint</h2>
                <div>
                    <button onClick={onBack} className="secondary">
                        ← Back
                    </button>
                </div>
            </div>

            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                    <option key={c} value={c}>
                        {c}
                    </option>
                ))}
            </select>

            <input placeholder="Complaint Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />

            <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
                Submit anonymously
            </label>

            <div style={{ marginBottom: 12 }}>
                <input type="file" onChange={handleFile} />
                {fileName && <div style={{ marginTop: 8, fontSize: 13 }}>Selected: {fileName}</div>}
            </div>

            <div className="button-row">
                <button onClick={submitComplaint} className="primary">
                    Submit
                </button>
                <button onClick={saveDraft} className="secondary">
                    Save Draft
                </button>
            </div>

            {message && <p className="helper">{message}</p>}
        </div>
    );
}

/* ------------------------- Track Status (simple) ------------------------- */
function TrackStatus({ onBack }) {
    const [searchId, setSearchId] = useState("");
    const [result, setResult] = useState(null);
    const handleSearch = () => {
        const list = JSON.parse(localStorage.getItem("grievance_list") || "[]");
        const found = list.find((c) => c.id === searchId.trim());
        setResult(found || { notFound: true });
    };

    return (
        <div className="card">
            <h2>Track Complaint Status</h2>
            <input placeholder="Enter Complaint ID (e.g., G123456)" value={searchId} onChange={(e) => setSearchId(e.target.value)} />
            <div className="button-row">
                <button className="primary" onClick={handleSearch}>
                    Search
                </button>
                <button onClick={onBack} className="secondary">
                    Back
                </button>
            </div>

            {result && result.notFound && <p className="helper">Complaint not found. Check ID.</p>}
            {result && !result.notFound && (
                <div className="status-box" style={{ marginTop: 12 }}>
                    <p>
                        <strong>{result.id}</strong> - {result.title}
                    </p>
                    <p>
                        Status: <span style={{ color: "#f59e0b" }}>{result.status}</span>
                    </p>
                    <p>Filed by: {result.user}</p>
                    <p>Category: {result.category}</p>
                </div>
            )}
        </div>
    );
}

/* ------------------------- My Complaints (list + search/filter) ------------------------- */
function MyComplaints() {
    const [list, setList] = useState([]);
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("All");

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem("grievance_list") || "[]");
        setList(stored);
    }, []);

    const filtered = list.filter((c) => {
        if (filter !== "All" && c.category !== filter) return false;
        if (query && !(`${c.id} ${c.title} ${c.category}`.toLowerCase().includes(query.toLowerCase()))) return false;
        return true;
    });

    return (
        <div>
            <h2>My Complaints</h2>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input placeholder="Search by ID or title" value={query} onChange={(e) => setQuery(e.target.value)} />
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option>All</option>
                    <option>Academic</option>
                    <option>Hostel</option>
                    <option>Mess</option>
                    <option>Transport</option>
                    <option>Harassment</option>
                    <option>Other</option>
                </select>
            </div>

            {filtered.length === 0 && <p className="helper">No complaints found.</p>}
            <ul>
                {filtered.map((c) => (
                    <li key={c.id}>
                        <strong>{c.id}</strong> — {c.title} <em>({c.category})</em> —{" "}
                        <span style={{ color: c.status === "Resolved" ? "green" : "orange" }}>{c.status}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/* ------------------------- Notifications (mock) ------------------------- */
function Notifications() {
    const [notes] = useState([
        { id: 1, text: "Policy update: Complaints are processed within 15 days." },
        { id: 2, text: "Reminder: Provide supporting docs for harassment complaints." },
    ]);
    return (
        <div>
            <h2>Notifications</h2>
            {notes.map((n) => (
                <div key={n.id} className="status-box" style={{ marginBottom: 8 }}>
                    {n.text}
                </div>
            ))}
        </div>
    );
}

/* ------------------------- Profile ------------------------- */
function Profile({ user }) {
    return (
        <div>
            <h2>Profile</h2>
            <p>
                <strong>Name:</strong> {user.name}
            </p>
            <p>
                <strong>Role:</strong> Student
            </p>
            <p className="helper">You can request admin access by emailing grievance@campus.edu</p>
        </div>
    );
}