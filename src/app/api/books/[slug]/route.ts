import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { books } from "@/lib/books";

type SourceBook = {
  book: string;
  khasi_book_name_from_contents: string;
  provisional_reading_text: string;
};

type BibleSource = {
  title: string;
  books: SourceBook[];
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const index = books.findIndex((book) => book.slug === slug);

  if (index === -1) {
    return NextResponse.json(
      { error: "Book not found" },
      { status: 404 }
    );
  }

  try {
    const filePath = path.join(
      process.cwd(),
      "source-data",
      "khasi-nt-1979-three-source-comparison.json"
    );

    const source = JSON.parse(
      await readFile(filePath, "utf8")
    ) as BibleSource;

    const sourceBook = source.books?.[index];

    if (!sourceBook?.provisional_reading_text) {
      return NextResponse.json(
        { error: "Bible text for this book is not available." },
        { status: 404 }
      );
    }

    const text = sourceBook.provisional_reading_text.trim();

    return NextResponse.json({
      slug: books[index].slug,
      name: books[index].name,
      chapters: books[index].chapters,
      text,
    });
  } catch (error) {
    console.error("Bible source error:", error);

    return NextResponse.json(
      { error: "Could not read the Khasi NT 1979 comparison source." },
      { status: 500 }
    );
  }
}
