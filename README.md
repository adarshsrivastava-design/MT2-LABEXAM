# Neighbourhood Grocery Store Application (MT2 Lab Exam - Set I)

A Node.js & Express.js REST API for managing neighbourhood grocery store inventory (Part A) along with MongoDB queries for searching and updating store stock (Part B).

## Project Structure

```text
MT2-LABEXAM/
|-- package.json
|-- package-lock.json
|-- .gitignore
|-- README.md
|-- expressApp.js
|-- grocery.mongodb.js
|-- screenshots/
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended, ES modules enabled)
- [MongoDB](https://www.mongodb.com/) & `mongosh` or MongoDB Compass (for Part B)

## Part A: Express.js REST API

### Setup & Run

```bash
npm install
node expressApp.js
```

Expected console output:

```text
Express Server running at http://localhost:4000
```

### API Endpoints

| Method | Endpoint | Description | Success / Error Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Store welcome page (HTML) | `200` |
| `GET` | `/timings` | Store name and opening hours (HTML) | `200` |
| `GET` | `/items` | Get all grocery items (JSON) | `200` |
| `GET` | `/items/low-stock` | Get items with `stock < 10` | `200` |
| `GET` | `/items/:id` | Get a single item by `id` | `200` / `404` |
| `POST` | `/items` | Add a new item | `201` / `400` / `409` |
| `PUT` | `/items/:id` | Update item details (without changing `id`) | `200` / `400` / `404` |
| `DELETE` | `/items/:id` | Delete an item by `id` | `200` / `404` |

### Sample `POST /items` Request

```json
{
  "id": 4,
  "name": "Mustard Oil",
  "category": "Staples",
  "unit": "1 litre",
  "price": 150,
  "stock": 20
}
```

### Error Handling

- **404 Not Found**: Returned with a JSON message for missing items or unknown routes.
- **400 Bad Request**: Returned for missing/invalid fields, non-positive `price`, or malformed JSON in the request body.
- **409 Conflict**: Returned when attempting to `POST` an item with an `id` that already exists.
- **500 Internal Server Error**: Returned by the error-handling middleware for unexpected server errors.

## Part B: MongoDB Queries

1. Start your local MongoDB server (`mongod`).
2. Open `mongosh` or MongoDB Compass and execute the queries in [`grocery.mongodb.js`](./grocery.mongodb.js) in order:
   - Setup (`use("groceryDB")` and `insertMany`)
   - **Q5**: Insert Paneer (`id: 7`) and list Dairy items
   - **Q6**: Project `name` and `price` for items priced between `50` and `130`
   - **Q7**: Find `Grains` and `Staples` items with `stock >= 1`, sorted by `price` ascending
   - **Q8**: Increment Dairy prices by `3` and add `"fresh"` tag to item `4` using `$addToSet`
   - **Q9**: Single `bulkWrite()` with `insertOne`, `updateOne` (`$inc`), `updateOne` (`upsert: true`), and `deleteMany` (`stock: 0`)

## Screenshots

Place screenshots of the running server, HTML pages, Postman requests/responses, error response, and MongoDB query outputs inside the `screenshots/` folder before pushing to GitHub.
