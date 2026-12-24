const express = require("express");
const path = require("node:path");

const app = express();
const port = Number(process.env.PORT) || 3000;
const books = [];
let nextBookId = 1;

app.use(express.json());

app.get("/api/books", (request, response) => {
  const query = String(request.query.q || "").trim().toLowerCase();
  const matchingBooks = books.filter((book) => (
    book.title.toLowerCase().includes(query)
    || book.author.toLowerCase().includes(query)
  ));

  response.json(matchingBooks);
});

app.post("/api/books", (request, response) => {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const publicationYear = Number(body.publicationYear);

  if (!title || !author) {
    return response.status(400).json({ error: "Book title and author are required." });
  }
  if (!Number.isInteger(publicationYear) || publicationYear < 1) {
    return response.status(400).json({ error: "Publication year must be a positive whole number." });
  }

  const book = {
    id: `B${String(nextBookId).padStart(3, "0")}`,
    title,
    author,
    publicationYear,
  };
  nextBookId += 1;
  books.unshift(book);

  return response.status(201).json(book);
});

app.get("/", (request, response) => {
  response.redirect("/evaluation-2.html?api=1");
});

app.use(express.static(__dirname));

app.listen(port, () => {
  console.log(`Library Management System listening at http://localhost:${port}`);
});
