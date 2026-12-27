import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { books } from "@/lib/books";

type BibleLine = {
  line_number: number;
  text: string;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const index = books.findIndex((book) => book.slug === slug);

  if (index === -1) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }

  try {
    const book = books[index];
    const nextBook = books[index + 1];

    const filePath = path.join(
      process.cwd(),
      "src",
      "data",
      "ka-testament-complete.json"
    );

    const source = JSON.parse(await readFile(filePath, "utf8"));
    const lines = source.text_data.lines as BibleLine[];

    const end = nextBook ? nextBook.start - 1 : 39597;

    const text = lines
      .filter(
        (line) =>
          line.line_number >= book.start &&
          line.line_number <= end
      )
      .map((line) => line.text)
      .join("\n")
      .trim();

    return NextResponse.json({
      slug: book.slug,
      name: book.name,
      chapters: book.chapters,
      text,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not read the Bible JSON source." },
      { status: 500 }
    );
  }
}
