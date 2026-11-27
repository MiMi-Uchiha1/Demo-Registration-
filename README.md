# Student Demo Registration (Netlify + Node.js + MySQL)

Stack: static HTML/CSS/JS (`public/`), Node.js serverless functions (`netlify/functions/`), hosted MySQL.
PHP is not available on Netlify, so the server side is Node.js (allowed by the assignment).

## Setup
1. Create a cloud MySQL database (Aiven free tier, TiDB Cloud Serverless, Railway, or AWS RDS). Note host, port, user, password, db name.
2. Run `db/schema.sql` in MySQL Workbench (or any client) against that database. It creates `slots`, `students` and 6 slots.
3. Push this folder to a GitHub repo and import it in Netlify (Add new site > Import from Git). Build command: none. Publish dir: `public`.
4. In Netlify > Site configuration > Environment variables add: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (and DB_SSL=false only if your DB has no SSL).
5. Trigger a deploy. Open the site URL (`/` = registration, `/students.html` = list).

## Local run
`npm install -g netlify-cli && npm install && netlify dev` (put the same variables in a `.env` file).
`npm test` runs offline logic tests.

## API
GET /api/slots, GET /api/students, POST /api/register
