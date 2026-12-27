"use client";

import { useEffect, useMemo, useState } from "react";
import { books } from "@/lib/books";

type BookData = {
  slug: string;
  name: string;
  chapters: number;
  text: string;
};

export default function Home() {
  const [selected, setSelected] = useState<string | null>(null);
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [fontSize, setFontSize] = useState(19);
  const [tab, setTab] = useState("books");

  useEffect(() => {
    const last = localStorage.getItem("khasi-bible-last-book");
    const saved = localStorage.getItem("khasi-bible-bookmarks");
    if (last && books.some((book) => book.slug === last)) {
      setSelected(last);
    }
    if (saved) setBookmarks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (!selected) return;

    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      setBookData(null);

      try {
        const response = await fetch(`/api/books/${selected}`);
        if (!response.ok) throw new Error("Unable to load this book.");
        const data = await response.json();
        if (active) setBookData(data);
      } catch {
        if (active) setError("The Bible text could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }

    localStorage.setItem("khasi-bible-last-book", selected);
    load();

    return () => {
      active = false;
    };
  }, [selected]);

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return books.filter((book) =>
      book.name.toLowerCase().includes(query)
    );
  }, [search]);

  const currentIndex = books.findIndex((book) => book.slug === selected);
  const currentBook = currentIndex >= 0 ? books[currentIndex] : null;
  const isBookmarked = selected ? bookmarks.includes(selected) : false;

  function toggleBookmark() {
    if (!selected) return;
    const next = isBookmarked
      ? bookmarks.filter((item) => item !== selected)
      : [...bookmarks, selected];

    setBookmarks(next);
    localStorage.setItem("khasi-bible-bookmarks", JSON.stringify(next));
  }

  function openBook(slug: string) {
    setSelected(slug);
    setTab("reader");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToBook(direction: number) {
    const next = currentIndex + direction;
    if (next >= 0 && next < books.length) openBook(books[next].slug);
  }

  function goHome() {
    setTab("books");
    setSelected(null);
    setBookData(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={goHome}>
          <span className="brand-mark">K</span>
          <span>Ka Bible Khasi</span>
        </button>
        <span className="edition-label">TESTAMENT KABA THYMMAI</span>
      </header>

      {tab === "reader" && selected && currentBook ? (
        <section className="reader-page">
          <button className="back-link" onClick={goHome}>
            <span>←</span> Ki kitab baroh
          </button>

          <div className="reader-heading">
            <p className="eyebrow">KA TESTAMENT KABA THYMMAI</p>
            <h1>{currentBook.name}</h1>
            <p>{currentBook.chapters} chapters</p>
          </div>

          <div className="reader-toolbar">
            <button onClick={() => setFontSize((size) => Math.max(15, size - 1))}>
              A−
            </button>
            <span>Text size</span>
            <button onClick={() => setFontSize((size) => Math.min(27, size + 1))}>
              A+
            </button>
            <span className="toolbar-spacer" />
            <button
              className={isBookmarked ? "saved-button" : ""}
              onClick={toggleBookmark}
              aria-label="Bookmark this book"
            >
              {isBookmarked ? "♥ Saved" : "♡ Save"}
            </button>
          </div>

          <article className="scripture-card">
            {loading && <div className="loading-state">Pynkhreh ia ka ktien...</div>}
            {error && <div className="error-state">{error}</div>}
            {bookData && (
              <div className="scripture-text" style={{ fontSize }}>
                {bookData.text}
              </div>
            )}
          </article>

          <div className="book-navigation">
            <button
              onClick={() => goToBook(-1)}
              disabled={currentIndex === 0}
            >
              ← Book ba mynshuwa
            </button>
            <span>{currentIndex + 1} / 27</span>
            <button
              onClick={() => goToBook(1)}
              disabled={currentIndex === 26}
            >
              Book ban bud dien →
            </button>
          </div>
        </section>
      ) : (
        <div className="home-content">
          <section className="welcome-panel">
            <div className="welcome-copy">
              <p className="eyebrow">KA KTIEN U BLEI HA KA KTien KHASI</p>
              <h1>Pule. Puson.<br /><em>Im da ka Ktien.</em></h1>
              <p className="welcome-description">
                Pule ia ka Testament Kaba Thymmai ha ka ktien Khasi.
              </p>
              <button
                className="primary-button"
                onClick={() => openBook(
                  selected || "matthew"
                )}
              >
                Sdang pule <span>→</span>
              </button>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-circle">
                <div className="book-art">
                  <div className="book-page left-page" />
                  <div className="book-page right-page" />
                  <div className="book-spine" />
                </div>
                <span className="art-leaf leaf-one">✳</span>
                <span className="art-leaf leaf-two">✦</span>
              </div>
              <span className="art-caption">KA KTIEN · KA JINGIM</span>
            </div>
          </section>

          <section className="continue-section">
            <div>
              <p className="eyebrow">PYNBTENG IA KA JINGPULE</p>
              <h2>{selected ? books.find((b) => b.slug === selected)?.name : "Sdang na kaba nyngkong"}</h2>
              <p className="muted">
                {selected ? "Phai biang sha ka kitab ba khatduh ba phi pule." : "Jied ia ka kitab ban sdang pule."}
              </p>
            </div>
            <button
              className="continue-button"
              onClick={() => openBook(selected || "matthew")}
            >
              Pule mynta <span>→</span>
            </button>
          </section>

          <section className="books-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">KA TESTAMENT KABA THYMMAI</p>
                <h2>Ki Kitab</h2>
                <p className="muted">27 tylli ki kitab · 260 chapters</p>
              </div>
              <span className="book-count">27</span>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder=" wad ia ka kitab..."
                aria-label="Search books"
              />
              {search && (
                <button onClick={() => setSearch("")}>×</button>
              )}
            </div>

            <div className="book-grid">
              {filteredBooks.map((book) => {
                const index = books.findIndex((item) => item.slug === book.slug);
                return (
                  <button
                    className="book-card"
                    key={book.slug}
                    onClick={() => openBook(book.slug)}
                  >
                    <span className="book-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="book-card-name">{book.name}</span>
                    <span className="book-chapters">{book.chapters} chapters</span>
                    <span className="book-arrow">↗</span>
                  </button>
                );
              })}
              {filteredBooks.length === 0 && (
                <p className="empty-search">Ym shym la shem ia kata ka kitab.</p>
              )}
            </div>
          </section>
        </div>
      )}

      <footer className="footer">
        <span>Ka Bible Khasi</span>
        <span>Ka Testament Kaba Thymmai</span>
      </footer>

      <nav className="bottom-nav">
        <button className={tab === "books" ? "active" : ""} onClick={goHome}>
          <span>▦</span> Ki Kitab
        </button>
        <button
          className={tab === "reader" ? "active" : ""}
          onClick={() => openBook(selected || "matthew")}
        >
          <span>▤</span> Pule
        </button>
        <button
          onClick={() => {
            setSearch("");
            setTab("books");
            document.querySelector(".search-box input")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <span>⌕</span> Wad
        </button>
        <button
          onClick={() => {
            const first = bookmarks[0];
            if (first) openBook(first);
            else {
              setTab("books");
              alert("Ym pat don ki jingkynmaw.");
            }
          }}
        >
          <span>♡</span> Saved
        </button>
      </nav>
    </main>
  );
}
