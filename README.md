# Assignment A — Inventory Search API + UI

## Stack
- **Backend**: Node.js + Express
- **Frontend**: React (Vite)

---

## Setup & Run

### Backend
```bash
cd assignment-a/backend
npm install
npm start          # runs on http://localhost:4000
```

### Frontend
```bash
cd assignment-a/frontend
npm install
npm run dev        # runs on http://localhost:3000
```

---

## API

### `GET /search`

| Param       | Type   | Description                        |
|-------------|--------|------------------------------------|
| `q`         | string | Partial, case-insensitive name match |
| `category`  | string | Exact category match (case-insensitive) |
| `minPrice`  | number | Minimum price (inclusive)          |
| `maxPrice`  | number | Maximum price (inclusive)          |

*Examples:*
```
GET /search                              → all 15 items
GET /search?q=drill                      → items with "drill" in name
GET /search?category=Safety              → Safety category items
GET /search?minPrice=10&maxPrice=50      → items priced $10–$50
GET /search?q=steel&minPrice=5           → combined filters
```

*Error responses:*
- `400` if `minPrice` or `maxPrice` is non-numeric
- `400` if `minPrice > maxPrice`

### `GET /categories`+
Returns a sorted array of distinct category strings.

---

## Search Logic

1. Load the full in-memory inventory array (15 records).
2. Apply filters sequentially — each filter reduces the working set:
   - **Name (`q`)**: `item.name.toLowerCase().includes(query.toLowerCase())`
   - **Category**: Case-insensitive equality check
   - **Price range**: Numeric comparison against `item.price`
3. If no params are provided, all records are returned.
4. Respond with `{ count, results }`.

---

## Edge Cases Handled
| Case | Behaviour |
|------|-----------|
| Empty `q` param | Treated as no name filter |
| Non-numeric price | Returns `400` with descriptive error |
| `minPrice > maxPrice` | Returns `400` with descriptive error |
| No matches | Returns `{ count: 0, results: [] }` |
| Missing filter | That filter is simply skipped |

---

## Performance Improvement for Large Datasets

For production with thousands of SKUs, I would replace the in-memory array with *full-text search indexing* using *Elasticsearch* or *PostgreSQL's `tsvector` / `GIN` index*.

Specifically:
- Index `product_name` with a GIN trigram index (`pg_trgm`) so `ILIKE '%drill%'` queries run in milliseconds even at millions of rows.
- Add a *composite B-tree index* on `(category, price)` to make multi-filter queries avoid full table scans.
- Add *Redis caching* for the most common search queries with a short TTL (e.g. 30 seconds) to reduce DB load under high traffic.