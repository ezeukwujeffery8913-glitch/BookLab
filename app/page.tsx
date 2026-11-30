
"use client";

import { useEffect, useMemo, useState } from "react";

type Book = {
  id: number;
  title: string;
  author: string;
  course: string;
  category: "Library" | "Student";
  owner: string;
  color: string;
};

type Reservation = {
  book: Book;
  code: string;
  status: "Reserved" | "Collected";
};

type Listing = {
  id: number;
  title: string;
  author: string;
  type: "Sell" | "Rent";
  price: number;
  condition: "Brand new" | "Good condition" | "Fair condition";
  seller: string;
  status: "Available" | "Completed";
};

const COMMISSION_RATE = 0.10;

const books: Book[] = [
  { id: 1, title: "Introduction to Algorithms", author: "Thomas H. Cormen", course: "CSC 301", category: "Library", owner: "University Library", color: "bg-amber-100" },
  { id: 2, title: "Discrete Mathematics", author: "Kenneth Rosen", course: "MTH 202", category: "Student", owner: "Ada O.", color: "bg-blue-100" },
  { id: 3, title: "Computer Organization", author: "Carl Hamacher", course: "CSC 204", category: "Library", owner: "University Library", color: "bg-emerald-100" },
  { id: 4, title: "Clean Code", author: "Robert C. Martin", course: "SWE 301", category: "Student", owner: "Daniel K.", color: "bg-rose-100" },
  { id: 5, title: "Database System Concepts", author: "Abraham Silberschatz", course: "CSC 302", category: "Library", owner: "University Library", color: "bg-violet-100" },
  { id: 6, title: "Operating System Concepts", author: "Abraham Silberschatz", course: "CSC 308", category: "Student", owner: "Mariam A.", color: "bg-orange-100" },
];

const sampleListings: Listing[] = [
  { id: 101, title: "Clean Code", author: "Robert C. Martin", type: "Rent", price: 3000, condition: "Good condition", seller: "Daniel K.", status: "Available" },
  { id: 102, title: "Introduction to Psychology", author: "David Myers", type: "Sell", price: 6500, condition: "Brand new", seller: "Ada O.", status: "Available" },
  { id: 103, title: "Database System Concepts", author: "Abraham Silberschatz", type: "Rent", price: 2500, condition: "Fair condition", seller: "Mariam A.", status: "Available" },
];

type Page = "browse" | "confirmation" | "tracking" | "marketplace" | "list" | "myListings";

export default function Home() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [page, setPage] = useState<Page>("browse");

  const [listings, setListings] = useState<Listing[]>(sampleListings);
  const [loaded, setLoaded] = useState(false);
  const [listingSearch, setListingSearch] = useState("");
  const [listingFilter, setListingFilter] = useState("All");

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [listingType, setListingType] = useState<"Sell" | "Rent">("Sell");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<Listing["condition"]>("Good condition");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const savedReservation = localStorage.getItem("booklab-reservation");
    const savedListings = localStorage.getItem("booklab-listings");

    if (savedReservation) {
      try {
        setReservation(JSON.parse(savedReservation));
      } catch {
        localStorage.removeItem("booklab-reservation");
      }
    }

    if (savedListings) {
      try {
        setListings(JSON.parse(savedListings));
      } catch {
        setListings(sampleListings);
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("booklab-listings", JSON.stringify(listings));
    }
  }, [listings, loaded]);

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch = `${book.title} ${book.author} ${book.course}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter = filter === "All" || book.category === filter;
      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const matchesSearch = `${listing.title} ${listing.author} ${listing.seller}`
        .toLowerCase()
        .includes(listingSearch.toLowerCase());

      const matchesFilter =
        listingFilter === "All" || listing.type === listingFilter;

      return matchesSearch && matchesFilter;
    });
  }, [listings, listingSearch, listingFilter]);

  const completedListings = listings.filter(
    (listing) => listing.status === "Completed"
  );

  const totalRevenue = completedListings.reduce(
    (total, listing) => total + listing.price * COMMISSION_RATE,
    0
  );

  function reserveBook(book: Book) {
    const newReservation: Reservation = {
      book,
      code: Math.floor(100000 + Math.random() * 900000).toString(),
      status: "Reserved",
    };

    setReservation(newReservation);
    localStorage.setItem("booklab-reservation", JSON.stringify(newReservation));
    setPage("confirmation");
  }

  function collectBook() {
    if (!reservation) return;
    const updated = { ...reservation, status: "Collected" as const };
    setReservation(updated);
    localStorage.setItem("booklab-reservation", JSON.stringify(updated));
  }

  function cancelReservation() {
    setReservation(null);
    localStorage.removeItem("booklab-reservation");
    setPage("browse");
  }

  function submitListing(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newListing: Listing = {
      id: Date.now(),
      title: title.trim(),
      author: author.trim(),
      type: listingType,
      price: Number(price),
      condition,
      seller: "You",
      status: "Available",
    };

    setListings((current) => [newListing, ...current]);
    setTitle("");
    setAuthor("");
    setPrice("");
    setListingType("Sell");
    setCondition("Good condition");
    setNotice("Your book has been listed successfully!");
    setPage("myListings");
  }

  function completeTransaction(id: number) {
    setListings((current) =>
      current.map((listing) =>
        listing.id === id
          ? { ...listing, status: "Completed" as const }
          : listing
      )
    );
  }

  function removeListing(id: number) {
    setListings((current) => current.filter((listing) => listing.id !== id));
  }

  const inputClass =
    "w-full rounded-lg border border-[#ded8cb] bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#c49a5b]";

  function ListingCard({ listing }: { listing: Listing }) {
    const commission = listing.price * COMMISSION_RATE;

    return (
      <article className="overflow-hidden rounded-xl border border-[#e8e2d5] bg-white">
        <div className="flex h-40 items-center justify-center bg-[#f1ebdf]">
          <div className="flex h-28 w-20 flex-col justify-between rounded-r border-l-4 border-black/20 bg-[#72583b] p-2 text-white shadow-lg">
            <span className="text-[7px] tracking-widest">BOOKLAB</span>
            <span className="text-center text-xs font-bold">{listing.title}</span>
            <span className="text-[8px]">{listing.author}</span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
              listing.type === "Rent"
                ? "bg-blue-50 text-blue-700"
                : "bg-green-50 text-green-700"
            }`}>
              For {listing.type.toLowerCase()}
            </span>
            <span className={`text-xs font-medium ${
              listing.status === "Available" ? "text-green-700" : "text-gray-400"
            }`}>
              {listing.status}
            </span>
          </div>

          <h3 className="mt-4 text-lg font-semibold">{listing.title}</h3>
          <p className="mt-1 text-sm text-gray-500">{listing.author}</p>

          <p className="mt-3 text-2xl font-bold text-[#80602f]">
            ₦{listing.price.toLocaleString("en-NG")}
            <span className="text-xs font-normal text-gray-500">
              {listing.type === "Rent" ? " / rental period" : " / one-time"}
            </span>
          </p>

          <div className="mt-4 border-t border-[#eee9df] pt-4 text-xs text-gray-500">
            <p>Condition: <strong className="text-gray-700">{listing.condition}</strong></p>
            <p className="mt-1">Listed by: <strong className="text-gray-700">{listing.seller}</strong></p>
          </div>

          {listing.status === "Available" ? (
            <button
              onClick={() => completeTransaction(listing.id)}
              className="mt-4 w-full rounded-lg bg-[#342f26] py-3 text-sm font-semibold text-white hover:bg-[#554a38]"
            >
              Complete transaction (demo)
            </button>
          ) : (
            <div className="mt-4 rounded-lg bg-green-50 p-3 text-center text-xs text-green-700">
              Transaction completed · BookLab commission: ₦{commission.toLocaleString("en-NG")}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f0] text-[#292820]">
      <header className="border-b border-[#e8e2d5] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-5 md:flex-row md:items-center">
          <button onClick={() => setPage("browse")} className="text-left">
            <div className="text-2xl font-bold tracking-tight">
              Book<span className="text-[#a7793c]">Lab.</span>
            </div>
            <div className="text-xs tracking-widest text-gray-500">
              YOUR CAMPUS BOOK HUB
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <button onClick={() => setPage("browse")} className="hover:text-[#a7793c]">Browse books</button>
            <button onClick={() => setPage("marketplace")} className="hover:text-[#a7793c]">Marketplace</button>
            <button onClick={() => setPage("list")} className="hover:text-[#a7793c]">List a book</button>
            <button onClick={() => setPage("myListings")} className="hover:text-[#a7793c]">My listings</button>
            <button onClick={() => setPage("tracking")} className="hover:text-[#a7793c]">My reservation</button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">

        {page === "browse" && (
          <>
            <section className="rounded-2xl bg-[#342f26] px-7 py-12 text-white md:px-12">
              <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#d8b77e]">
                DISCOVER. RESERVE. LEARN.
              </p>
              <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
                The right book can change your semester.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#e4ded2]">
                Find textbooks from your university library and fellow students.
                Reserve a copy and arrange a campus handover.
              </p>
              <div className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, author or course code..."
                  className="w-full rounded-lg border border-white/20 bg-white px-5 py-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
                <button onClick={() => setSearch("")} className="rounded-lg bg-[#c49a5b] px-7 py-4 text-sm font-semibold text-white">
                  Clear search
                </button>
              </div>
            </section>

            <section className="mt-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-[#a7793c]">THE COLLECTION</p>
                  <h2 className="mt-2 text-2xl font-semibold">Explore textbooks</h2>
                  <p className="mt-1 text-sm text-gray-500">Find your next essential course material.</p>
                </div>
                <div className="flex gap-2">
                  {["All", "Library", "Student"].map((item) => (
                    <button key={item} onClick={() => setFilter(item)} className={`rounded-full px-5 py-2 text-sm ${
                      filter === item ? "bg-[#342f26] text-white" : "border border-[#ded8cb] bg-white text-gray-600"
                    }`}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBooks.map((book) => (
                  <article key={book.id} className="overflow-hidden rounded-xl border border-[#e8e2d5] bg-white transition hover:-translate-y-1 hover:shadow-lg">
                    <div className={`${book.color} flex h-48 items-center justify-center`}>
                      <div className="flex h-36 w-24 flex-col justify-between rounded-r-md border-l-4 border-black/20 bg-[#72583b] p-3 text-white shadow-xl">
                        <span className="text-[9px] tracking-widest">BOOKLAB LIBRARY</span>
                        <span className="text-center text-xs font-bold leading-4">{book.title}</span>
                        <span className="text-[9px]">{book.author}</span>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#f2ede3] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#80602f]">{book.category}</span>
                        <span className="text-xs text-gray-400">{book.course}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold">{book.title}</h3>
                      <p className="mt-1 text-sm text-gray-500">{book.author}</p>
                      <div className="mt-4 border-t border-[#eee9df] pt-4">
                        <p className="text-xs text-gray-500">Provided by: <strong className="text-gray-700">{book.owner}</strong></p>
                        <button onClick={() => reserveBook(book)} className="mt-4 w-full rounded-lg bg-[#342f26] py-3 text-sm font-semibold text-white">
                          Reserve this book
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {filteredBooks.length === 0 && <p className="py-12 text-center text-gray-500">No books found.</p>}
            </section>
          </>
        )}

        {page === "marketplace" && (
          <section>
            <div className="rounded-2xl bg-[#342f26] px-7 py-10 text-white md:px-12">
              <p className="text-xs font-semibold tracking-[0.25em] text-[#d8b77e]">THE STUDENT MARKETPLACE</p>
              <h1 className="mt-3 text-3xl font-semibold md:text-4xl">Buy, rent and share textbooks.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#e4ded2]">
                Discover affordable textbooks listed by fellow students.
                You can also earn from books you no longer need.
              </p>
              <button onClick={() => setPage("list")} className="mt-6 rounded-lg bg-[#c49a5b] px-6 py-3 text-sm font-semibold text-white">
                + List your book
              </button>
            </div>

            <div className="mt-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-semibold">Available listings</h2>
                <p className="mt-1 text-sm text-gray-500">Books offered by the campus community.</p>
              </div>
              <div className="flex gap-2">
                {["All", "Sell", "Rent"].map((item) => (
                  <button key={item} onClick={() => setListingFilter(item)} className={`rounded-full px-5 py-2 text-sm ${
                    listingFilter === item ? "bg-[#342f26] text-white" : "border border-[#ded8cb] bg-white text-gray-600"
                  }`}>{item}</button>
                ))}
              </div>
            </div>

            <input value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} placeholder="Search marketplace..." className={`${inputClass} mt-5 max-w-xl`} />

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
            </div>
            {filteredListings.length === 0 && <p className="py-12 text-center text-gray-500">No matching listings found.</p>}
            <p className="mt-6 text-xs text-gray-400">Transaction buttons are for demonstration only. No real payment is collected.</p>
          </section>
        )}

        {page === "list" && (
          <section className="mx-auto max-w-2xl rounded-2xl border border-[#e8e2d5] bg-white p-8 shadow-sm md:p-10">
            <p className="text-xs font-semibold tracking-widest text-[#a7793c]">SELL OR RENT</p>
            <h1 className="mt-3 text-3xl font-semibold">List your textbook</h1>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Give another student access to a book you own and earn from it.
            </p>

            <form onSubmit={submitListing} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">Book title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Clean Code" className={inputClass} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Author</label>
                <input required value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="e.g. Robert C. Martin" className={inputClass} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">What would you like to do?</label>
                <div className="grid grid-cols-2 gap-3">
                  {(["Sell", "Rent"] as const).map((type) => (
                    <button type="button" key={type} onClick={() => setListingType(type)} className={`rounded-lg border py-3 text-sm font-semibold ${
                      listingType === type ? "border-[#342f26] bg-[#342f26] text-white" : "border-[#ded8cb]"
                    }`}>{type === "Sell" ? "Sell my book" : "Rent my book"}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Price (₦)</label>
                <input required min="1" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 3000" className={inputClass} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Book condition</label>
                <select value={condition} onChange={(e) => setCondition(e.target.value as Listing["condition"])} className={inputClass}>
                  <option>Brand new</option>
                  <option>Good condition</option>
                  <option>Fair condition</option>
                </select>
              </div>

              <div className="rounded-xl bg-[#f8f6f0] p-4">
                <p className="text-sm font-semibold">How BookLab earns</p>
                <p className="mt-2 text-xs leading-5 text-gray-500">
                  BookLab proposes a 10% commission on successful transactions.
                  The commission is calculated when a transaction is marked complete.
                </p>
                {Number(price) > 0 && (
                  <div className="mt-3 border-t border-[#e8e2d5] pt-3 text-sm">
                    <div className="flex justify-between"><span>Listing price</span><strong>₦{Number(price).toLocaleString("en-NG")}</strong></div>
                    <div className="mt-2 flex justify-between"><span>Proposed BookLab commission</span><strong>₦{(Number(price) * COMMISSION_RATE).toLocaleString("en-NG")}</strong></div>
                    <div className="mt-2 flex justify-between font-semibold"><span>Owner receives</span><span>₦{(Number(price) * (1 - COMMISSION_RATE)).toLocaleString("en-NG")}</span></div>
                  </div>
                )}
              </div>

              <button type="submit" className="w-full rounded-lg bg-[#342f26] py-4 text-sm font-semibold text-white hover:bg-[#554a38]">
                Publish listing
              </button>
              <button type="button" onClick={() => setPage("marketplace")} className="w-full rounded-lg border border-[#ded8cb] py-3 text-sm">
                Cancel
              </button>
            </form>
          </section>
        )}

        {page === "myListings" && (
          <section>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#a7793c]">YOUR SELLER SPACE</p>
                <h1 className="mt-3 text-3xl font-semibold">My listings</h1>
                <p className="mt-2 text-sm text-gray-500">Manage books you've added to the marketplace.</p>
              </div>
              <button onClick={() => setPage("list")} className="rounded-lg bg-[#342f26] px-5 py-3 text-sm font-semibold text-white">+ List a book</button>
            </div>

            {notice && <p className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">{notice}</p>}

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.filter((listing) => listing.seller === "You").map((listing) => (
                <div key={listing.id}>
                  <ListingCard listing={listing} />
                  <button onClick={() => removeListing(listing.id)} className="mt-2 w-full rounded-lg border border-red-200 py-2 text-xs text-red-600">
                    Remove listing
                  </button>
                </div>
              ))}
            </div>

            {listings.filter((listing) => listing.seller === "You").length === 0 && (
              <div className="mt-8 rounded-xl border border-dashed border-[#d8cdbb] py-16 text-center">
                <p className="font-semibold">You haven't listed any books yet.</p>
                <p className="mt-2 text-sm text-gray-500">List a textbook to start earning.</p>
                <button onClick={() => setPage("list")} className="mt-5 rounded-lg bg-[#342f26] px-6 py-3 text-sm text-white">List your first book</button>
              </div>
            )}
          </section>
        )}

        {page === "confirmation" && reservation && (
          <section className="mx-auto max-w-2xl rounded-2xl border border-[#e8e2d5] bg-white p-8 text-center shadow-sm md:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</div>
            <p className="mt-6 text-xs font-semibold tracking-widest text-[#a7793c]">RESERVATION CONFIRMED</p>
            <h1 className="mt-3 text-3xl font-semibold">Your book is reserved!</h1>
            <p className="mt-3 text-sm leading-6 text-gray-500">Keep your pickup code safe and present it during the campus handover.</p>
            <div className="mt-8 rounded-xl bg-[#f8f6f0] p-6">
              <p className="text-xs uppercase tracking-widest text-gray-500">Your six-digit pickup code</p>
              <p className="mt-3 text-4xl font-bold tracking-[0.3em] text-[#80602f]">{reservation.code}</p>
            </div>
            <div className="mt-6 text-left">
              <p className="text-xs uppercase tracking-widest text-gray-400">Reserved book</p>
              <p className="mt-2 font-semibold">{reservation.book.title}</p>
              <p className="mt-1 text-sm text-gray-500">{reservation.book.author} · {reservation.book.course}</p>
              <p className="mt-3 text-sm text-gray-600">Handover provider: {reservation.book.owner}</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => setPage("tracking")} className="flex-1 rounded-lg bg-[#342f26] py-3 text-sm font-semibold text-white">Track reservation</button>
              <button onClick={() => setPage("browse")} className="flex-1 rounded-lg border border-[#ded8cb] py-3 text-sm font-semibold">Browse more books</button>
            </div>
          </section>
        )}

        {page === "tracking" && (
          <section className="mx-auto max-w-2xl rounded-2xl border border-[#e8e2d5] bg-white p-8 shadow-sm md:p-12">
            <p className="text-xs font-semibold tracking-widest text-[#a7793c]">YOUR BOOKLAB ACTIVITY</p>
            <h1 className="mt-3 text-3xl font-semibold">My reservation</h1>
            {!reservation ? (
              <div className="py-12 text-center">
                <p className="text-lg font-semibold">No active reservation</p>
                <p className="mt-2 text-sm text-gray-500">Browse the collection to reserve your first book.</p>
                <button onClick={() => setPage("browse")} className="mt-6 rounded-lg bg-[#342f26] px-6 py-3 text-sm text-white">Explore books</button>
              </div>
            ) : (
              <>
                <div className="mt-8 rounded-xl bg-[#f8f6f0] p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">Reservation status</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${reservation.status === "Collected" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-800"}`}>{reservation.status}</span>
                  </div>
                  <h2 className="mt-5 text-xl font-semibold">{reservation.book.title}</h2>
                  <p className="mt-1 text-sm text-gray-500">{reservation.book.author}</p>
                  <p className="mt-4 text-sm">Pickup code: <strong>{reservation.code}</strong></p>
                  <p className="mt-2 text-sm">Provider: {reservation.book.owner}</p>
                </div>
                <div className="mt-8 space-y-5">
                  <div className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">✓</span>
                    <div><p className="font-semibold">Book reserved</p><p className="text-sm text-gray-500">Your reservation has been recorded.</p></div>
                  </div>
                  <div className="flex gap-4">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${reservation.status === "Collected" ? "bg-green-100 text-green-700" : "bg-[#f1ebdf] text-[#80602f]"}`}>{reservation.status === "Collected" ? "✓" : "2"}</span>
                    <div><p className="font-semibold">Campus handover</p><p className="text-sm text-gray-500">Present your pickup code to the provider.</p></div>
                  </div>
                </div>
                {reservation.status === "Reserved" && <button onClick={collectBook} className="mt-8 w-full rounded-lg bg-[#342f26] py-4 text-sm font-semibold text-white">I've picked it up (demo)</button>}
                {reservation.status === "Collected" && <p className="mt-8 rounded-lg bg-green-50 p-4 text-center text-sm font-semibold text-green-700">Collection marked as complete!</p>}
                <button onClick={cancelReservation} className="mt-4 w-full rounded-lg border border-[#ded8cb] py-3 text-sm text-gray-600">Clear demo reservation</button>
              </>
            )}
          </section>
        )}

        <section className="mt-12 rounded-2xl border border-[#e8e2d5] bg-white p-6 md:p-8">
          <p className="text-xs font-semibold tracking-widest text-[#a7793c]">BOOKLAB BUSINESS OVERVIEW</p>
          <h2 className="mt-2 text-2xl font-semibold">Our marketplace model</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            BookLab proposes a 10% commission on completed student-to-student
            marketplace transactions. Library reservations remain free.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f8f6f0] p-5">
              <p className="text-xs text-gray-500">Total listings</p>
              <p className="mt-2 text-2xl font-bold">{listings.length}</p>
            </div>
            <div className="rounded-xl bg-[#f8f6f0] p-5">
              <p className="text-xs text-gray-500">Completed demo transactions</p>
              <p className="mt-2 text-2xl font-bold">{completedListings.length}</p>
            </div>
            <div className="rounded-xl bg-[#f8f6f0] p-5">
              <p className="text-xs text-gray-500">Illustrative commission earned</p>
              <p className="mt-2 text-2xl font-bold text-[#80602f]">₦{totalRevenue.toLocaleString("en-NG")}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-gray-400">
            Demonstration figures only. No real payments or commissions are collected.
          </p>
        </section>

        <footer className="mt-12 border-t border-[#e8e2d5] py-7 text-center">
          <p className="text-lg font-bold">Book<span className="text-[#a7793c]">Lab.</span></p>
          <p className="mt-2 text-xs text-gray-500">Connecting students to the books they need.</p>
          <p className="mt-4 text-[10px] text-gray-400">
            PAU student marketplace concept · Sample listings and demo transactions · Not connected to PAU library systems or a payment provider
          </p>
        </footer>
      </div>
    </main>
  );
}
