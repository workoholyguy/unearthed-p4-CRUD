# web103_unit3_lab

## End-to-End Request Flow (Delete Path Example)

1. **React Handler**
   - `EditGift.jsx` uses `const { id } = useParams();`, so a URL like `/gifts/7/edit` provides `id === "7"`.
   - Clicking Delete calls `deleteGift(event)`, which does `event.preventDefault()` to stop the form submit, prepares:
     ```js
     const options = {
       method: "DELETE",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify(gift),
     };
     ```
     and runs `await fetch(`/gifts/${id}`, options);`.

2. **Dev Proxy → Backend**
   - Vite’s dev server proxy (see `vite.config.js`) forwards any `/gifts/...` request to `http://localhost:3001`. The browser effectively performs `DELETE http://localhost:3001/gifts/7`.

3. **Express Middleware Pipeline (`server/server.js`)**
   - `app.use(cors());` inserts CORS headers on every response so a browser running the frontend on `localhost:5176` may access the backend on `localhost:3001`.
   - `app.use(express.json());` is the JSON body parser: it reads the incoming request stream, parses JSON, and assigns the result to `req.body`. Without it, every controller would see `req.body === undefined`.
   - `app.use("/gifts", router);` hands any `/gifts/...` request to the router in `server/routes/gifts.js`. Express constructs the `req` object once and passes the same reference down this chain.

4. **Routing and Parameter Extraction (`server/routes/gifts.js`)**
   - `const router = express.Router();` creates a mini Express app with its own middleware stack.
   - `router.delete("/:id", deleteGift);` registers a DELETE route. When the path `/gifts/7` hits this router:
     - Express strips the `/gifts` prefix (because of `app.use("/gifts", ...)`), leaving `/7`.
     - It matches `/7` with the pattern `/:id`, captures `"7"`, and stores it as `req.params.id`.
     - Express invokes `deleteGift(req, res)`. You never see `req.params.id` in the router file itself; Express fills it in automatically before the handler runs.

5. **Controller Logic + Database (`server/controllers/gifts.js`)**
   - `const id = parseInt(req.params.id);` converts the string route param to the number `7` so it matches the integer column in Postgres.
   - `await pool.query("DELETE FROM gifts WHERE id = $1", [id]);` executes the SQL using the pg connection pool created in `config/database.js` from environment variables (`process.env.PGUSER`, `PGPASSWORD`, `PGDATABASE`, etc.).
   - `res.status(200).json(results.rows[0]);` builds the HTTP response: `status(200)` sets “200 OK”, `.json(...)` serializes the first returned row (usually `undefined`, so JSON `null`) and ends the response. If the controller didn’t send a response, the request would hang.

6. **Client Follow-up**
   - Back in `EditGift.jsx`, the `await fetch(...)` promise resolves once the response arrives. If `response.ok` is false, the catch/log branch runs and the user stays on the page. Otherwise `window.location.assign("/")` redirects to the home page. Because the redirect happens after the fetch resolves, the request isn’t aborted mid-flight.

---

## Middleware in This App

- **`cors()`**  
  Adds the standard CORS headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, `Access-Control-Allow-Credentials`) so browsers permit cross-origin requests from the Vite dev server or another production domain.

- **`express.json()`**  
  Reads the request stream, parses JSON, and attaches the parsed payload to `req.body`. Middleware all share the same `req` reference, so downstream handlers simply find `req.body` populated without extra work.

- **`app.use("/gifts", router)`**  
  Mounts the router at `/gifts`. Every route registered on that router (`router.get`, `router.post`, `router.patch`, `router.delete`) is middleware that handles a particular HTTP method + path, extracts route parameters into `req.params`, and calls the appropriate controller.

---

## CORS Refresher

- Browsers enforce same-origin policy; without explicit permission, JavaScript running on one origin cannot read responses from another origin.
- Typical CORS headers:
  - `Access-Control-Allow-Origin`: origins allowed to read the response (`*` in development, specific domains in production).
  - `Access-Control-Allow-Methods`: which HTTP verbs are permitted (GET, POST, PATCH, DELETE, etc.).
  - `Access-Control-Allow-Headers`: which custom request headers are allowed.
  - `Access-Control-Allow-Credentials`: whether cookies/authorization headers may accompany the request.
- `app.use(cors())` sets sensible defaults and handles CORS preflight (OPTIONS) requests automatically.

---

## Production Deployment Checklist

1. **Frontend (React/Vite)**
   - Build once with `npm run build`; output lands in `client/dist/`.
   - Deploy those static files to a static host such as Netlify, Vercel, Render Static Sites, GitHub Pages, or AWS S3 + CloudFront.
   - Update API calls to use the backend’s public URL (e.g., `https://api.example.com/gifts`), or configure the static host to proxy `/gifts` to the backend so the code can keep relative paths.

2. **Backend (Express)**
   - Deploy the `server/` directory to a Node-friendly platform: Render Web Service, Fly.io, Railway, Heroku, DigitalOcean Droplet, AWS EC2, etc.
   - Install dependencies, set environment variables (`PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, `PGPORT`, `PORT`, etc.), and run `node server/server.js` with a process manager (`pm2`, `systemd`, provider-specific runtime).
   - Terminate SSL and handle port 80/443 via whichever ingress/load balancer the platform provides. Optionally serve the SPA directly by copying `client/dist` into the backend and adding `express.static` plus a catch-all route.

3. **Database**
   - Continue using Render’s managed Postgres (or another hosted Postgres such as Neon, Supabase, AWS RDS). These services run on their own infrastructure; you just keep the connection string in your backend’s environment variables.
   - No need for an additional VM unless you want to self-host; the SaaS database already manages hardware, backups, and updates.

4. **Operational Extras**
   - Add logging/monitoring (e.g., `morgan`, provider dashboards) once deployed.
   - Automate builds and deploys via CI/CD (GitHub Actions → Netlify/Render/etc.).
   - Keep secrets out of the repository; rely on environment variables or secret managers.

This captures the full flow from the browser’s Delete click through the Express middleware/router/controller stack to Postgres and back, along with the infrastructure steps needed to run the same stack in production.

---


