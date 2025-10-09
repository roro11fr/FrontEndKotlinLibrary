import { useEffect, useMemo, useState } from "react";
import { apiDelete, apiGet, apiPost } from "../lib/api";

function unwrapPage(x) {
  return x?.content ?? x;
}

export default function Library() {
  const [authors, setAuthors] = useState([]);
  const [books, setBooks] = useState([]);
  const [aName, setAName] = useState("");
  const [bTitle, setBTitle] = useState("");
  const [bYear, setBYear] = useState("");
  const [bAuthorId, setBAuthorId] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function loadAuthors() {
    const a = await apiGet("/authors");
    setAuthors(unwrapPage(a) ?? []);
  }
  async function loadBooks(authorId = null) {
    const url = authorId ? `/books?authorId=${authorId}` : `/books`;
    const b = await apiGet(url);
    setBooks(unwrapPage(b) ?? []);
  }

  async function loadAll(authorId = null) {
    setLoading(true);
    setErr("");
    try {
      await Promise.all([loadAuthors(), loadBooks(authorId)]);
    } catch {
      setErr("Failed to load data. Is the API running?");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addAuthor(e) {
    e.preventDefault();
    if (!aName.trim()) return;
    try {
      await apiPost("/authors", { name: aName }, true);
      setAName("");
      await loadAuthors();
    } catch (e) {
      alert(e.message || "Add author failed");
    }
  }

  async function addBook(e) {
    e.preventDefault();
    if (!bTitle.trim() || !bYear || !bAuthorId) return;
    try {
      await apiPost(
        "/books",
        { title: bTitle, year: Number(bYear), authorId: Number(bAuthorId) },
        true
      );
      setBTitle("");
      setBYear("");
      setBAuthorId("");
      await loadBooks(selectedAuthorId);
    } catch (e) {
      alert(e.message || "Add book failed");
    }
  }

  async function deleteAuthor(id) {
    if (!window.confirm("Delete this author?")) return;
    try {
      // încercare normală
      await apiDelete(`/authors/${id}`);
    } catch (e) {
      // dacă e 409 sau mesaj de conflict, încearcă forțat
      const wantForce =
        e.message?.includes("409") ||
        window.confirm(
          "This author still has books. If you continue, ALL their books will also be deleted. Do you want to proceed?"
        );
      if (!wantForce) return;
      await apiDelete(`/authors/${id}?force=true`);
    }

    const next = String(selectedAuthorId) === String(id) ? null : selectedAuthorId;
    setSelectedAuthorId(next);
    await Promise.all([loadAuthors(), loadBooks(next)]);
  }

  async function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    try {
      await apiDelete(`/books/${id}`);
      await loadBooks(selectedAuthorId);
    } catch (e) {
      alert(e.message || "Delete failed");
    }
  }

  const filteredTitle = useMemo(() => {
    if (!selectedAuthorId) return "Books";
    const a = authors.find((x) => String(x.id) === String(selectedAuthorId));
    return `Books — filtered by ${a?.name ?? `#${selectedAuthorId}`}`;
  }, [authors, selectedAuthorId]);

  return (
    <div style={{ maxWidth: 1100, margin: "40px auto" }}>
      <h1 style={{ fontSize: 48, marginBottom: 24 }}>Library UI</h1>

      {err && (
        <div style={{ background: "#300", padding: 10, borderRadius: 10, marginBottom: 12 }}>
          {err}
        </div>
      )}
      {loading && <div style={{ opacity: 0.7, marginBottom: 8 }}>Loading…</div>}

      <section style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24 }}>
        {/* AUTHORS */}
        <div style={{ border: "1px solid #333", borderRadius: 16, padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>Authors</h2>

          <form onSubmit={addAuthor} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <input
              placeholder="Author name"
              value={aName}
              onChange={(e) => setAName(e.target.value)}
              style={{
                flex: 1,
                background: "#222",
                color: "#eee",
                border: "1px solid #333",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            />
            <button style={{ borderRadius: 12, padding: "10px 16px" }}>Add</button>
          </form>

          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {authors.map((a) => (
              <li
                key={a.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#181818",
                  padding: "10px 12px",
                  borderRadius: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    onClick={async () => {
                      const next = String(selectedAuthorId) === String(a.id) ? null : a.id;
                      setSelectedAuthorId(next);
                      await loadBooks(next);
                    }}
                    title="Filter books by this author"
                    style={{
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "1px solid #333",
                      background: String(selectedAuthorId) === String(a.id) ? "#333" : "#222",
                      color: "#eee",
                      cursor: "pointer",
                    }}
                  >
                    {String(selectedAuthorId) === String(a.id) ? "Showing" : "Show"}
                  </button>

                  <span>{a.name}</span>
                </div>

                <button
                  onClick={() => deleteAuthor(a.id)}
                  style={{
                    background: "#1d1d1d",
                    border: "1px solid #444",
                    color: "#ddd",
                    padding: "6px 10px",
                    borderRadius: 8,
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* BOOKS */}
        <div style={{ border: "1px solid #333", borderRadius: 16, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h2 style={{ marginTop: 0, marginBottom: 12, flex: 1 }}>{filteredTitle}</h2>
            {selectedAuthorId && (
              <button
                onClick={async () => {
                  setSelectedAuthorId(null);
                  await loadBooks(null);
                }}
                style={{ padding: "8px 12px", borderRadius: 8 }}
              >
                Show all
              </button>
            )}
          </div>

          <form
            onSubmit={addBook}
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <input
              placeholder="Title"
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              style={{
                background: "#222",
                color: "#eee",
                border: "1px solid #333",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            />
            <input
              type="number"
              placeholder="Year"
              value={bYear}
              onChange={(e) => setBYear(e.target.value)}
              style={{
                background: "#222",
                color: "#eee",
                border: "1px solid #333",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            />
            <select
              value={bAuthorId}
              onChange={(e) => setBAuthorId(e.target.value)}
              style={{
                background: "#222",
                color: "#eee",
                border: "1px solid #333",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            >
              <option value="">Author</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <button>Add</button>
          </form>

          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {books.map((b) => (
              <li
                key={b.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#181818",
                  padding: "10px 12px",
                  borderRadius: 10,
                }}
              >
                <div>
                  <b>{b.title}</b> — {b.year}{" "}
                  <span style={{ opacity: 0.8 }}>by {b.authorName}</span>
                </div>
                <button
                  onClick={() => deleteBook(b.id)}
                  style={{
                    background: "#1d1d1d",
                    border: "1px solid #444", // <-- fix la ghilimele
                    color: "#ddd",
                    padding: "6px 10px",
                    borderRadius: 8,
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
