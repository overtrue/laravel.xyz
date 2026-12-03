type Book = { slug: string; title: string; topic: string };

export default function Shelf({ books, topic }: { books: Book[]; topic: string }) {
    return (
        <main>
            <h1>Reading Room</h1>
            <form action="/shelf" method="get">
                <label>
                    Topic
                    <select name="topic" defaultValue={topic}>
                        <option value="">All topics</option>
                        <option value="go">Go</option>
                        <option value="design">Design</option>
                    </select>
                </label>
                <button>Browse shelf</button>
            </form>
            {books.length ? (
                <ul>{books.map(book => <li key={book.slug}>{book.title}</li>)}</ul>
            ) : (
                <p>No books on this shelf yet.</p>
            )}
        </main>
    );
}
