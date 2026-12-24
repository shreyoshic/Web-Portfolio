const bookForm = document.querySelector("#book-form");
const bookSearchForm = document.querySelector("#book-search-form");
const bookRows = document.querySelector("#book-rows");
const bookFeedback = document.querySelector("#book-feedback");
const bookCount = document.querySelector("#book-count");
const bookSearch = document.querySelector("#book-search");
const apiMode = new URLSearchParams(window.location.search).get("api") === "1";
const localBooks = [];
let nextLocalBookId = 1;

if (apiMode) {
  document.querySelector("#library-mode").textContent =
    "Express API mode: records are kept in server memory and reset when the server restarts.";
}

async function getBooks(searchTerm) {
  if (apiMode) {
    const response = await fetch(`/api/books?q=${encodeURIComponent(searchTerm)}`);
    if (!response.ok) throw new Error(`Book search failed (HTTP ${response.status}).`);
    return response.json();
  }

  const query = searchTerm.trim().toLowerCase();
  return localBooks.filter((book) => (
    book.title.toLowerCase().includes(query)
    || book.author.toLowerCase().includes(query)
  ));
}

function renderBooks(books) {
  bookRows.replaceChildren();

  if (books.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "No matching book records.";
    row.appendChild(cell);
    bookRows.appendChild(row);
  } else {
    books.forEach((book) => {
      const row = document.createElement("tr");
      [book.id, book.title, book.author, String(book.publicationYear)].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      bookRows.appendChild(row);
    });
  }

  bookCount.textContent = `${books.length} ${books.length === 1 ? "book" : "books"} displayed.`;
}

async function refreshBooks() {
  try {
    const books = await getBooks(bookSearch.value);
    renderBooks(books);
  } catch (error) {
    bookFeedback.textContent = error instanceof Error
      ? error.message
      : "Unable to load book records.";
  }
}

bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  bookFeedback.textContent = "";

  try {
    const title = document.querySelector("#book-title").value.trim();
    const author = document.querySelector("#book-author").value.trim();
    const publicationYear = Number(document.querySelector("#book-year").value);

    if (!title) throw new Error("Enter a book title.");
    if (!author) throw new Error("Enter the author's name.");
    if (!Number.isInteger(publicationYear) || publicationYear < 1) {
      throw new Error("Enter a positive whole-number publication year.");
    }

    if (apiMode) {
      const response = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, publicationYear }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Book could not be added (HTTP ${response.status}).`);
    } else {
      localBooks.unshift({
        id: `B${String(nextLocalBookId).padStart(3, "0")}`,
        title,
        author,
        publicationYear,
      });
      nextLocalBookId += 1;
    }

    bookForm.reset();
    bookFeedback.textContent = `"${title}" was added to the library.`;
    await refreshBooks();
    document.querySelector("#book-title").focus();
  } catch (error) {
    bookFeedback.textContent = error instanceof Error
      ? error.message
      : "Unable to add this book.";
  }
});

bookSearchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  bookFeedback.textContent = "";
  await refreshBooks();
});

document.querySelector("#clear-book-search").addEventListener("click", async () => {
  bookSearch.value = "";
  bookFeedback.textContent = "";
  await refreshBooks();
  bookSearch.focus();
});

refreshBooks();
