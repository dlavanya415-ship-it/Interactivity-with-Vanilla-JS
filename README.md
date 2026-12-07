# Kestrel Goods — E-Commerce Order Operations Dashboard

An interactive **Level 1** e-commerce orders dashboard built with **pure HTML5, CSS3, and Vanilla JavaScript**—with zero external JavaScript libraries or CSS frameworks.

---

## Features

- **Real-Time Multi-Criteria Filtering**
  - **Live Search**: Instant filtering across Order ID, customer name, email, destination city, product name, category, and status.
  - **Category Dropdown**: Filter orders by product category (`Ceramics`, `Deskware`, `Textiles`, `Lighting`, `Leather`).
  - **Status Segmented Controls**: Filter by fulfillment state (`All`, `Fulfilled`, `Shipped`, `Processing`, `Cancelled`) with `aria-pressed` accessibility state.
  - **Quick Order Views**: Sidebar view shortcuts (`All Orders`, `Needs Fulfillment`, `High Value ($300+)`, `Completed Orders`).
  - **Reset Filters**: One-click reset restoring search, dropdown, status, view preset, and sort defaults.
- **Dynamic KPI Summary Cards**
  - Recalculates **Filtered Orders** (count & units share), **Total Revenue**, **Average Order Value** (mean revenue & average units per order), and **Fulfilled & Shipped Rate** directly from the currently filtered dataset.
- **Safe DOM Rendering**
  - All dynamic UI elements (KPI cards, filter controls, table rows, mobile cards, empty state, and the order details drawer) are constructed strictly with `document.createElement`, `textContent`, and `DocumentFragment` (`replaceChildren`)—with zero `innerHTML` usage.
- **Interactive Sorting, Inspection & Export**
  - Clickable column headers with ascending/descending sort and `aria-sort` attributes.
  - Click or press `Enter` on any order row (or mobile card) to inspect full order details in a slide-over drawer (`Escape` to close).
  - **Export CSV** downloads the currently filtered and sorted order list as `kestrel-orders.csv`.
- **Responsive CSS Grid & Flexbox Layout**
  - Adapts smoothly from a `248px` sidebar + 4-column KPI desktop workspace (`1440px`) down to a 2-column tablet layout and single-column mobile card view (`<= 760px`).

---

## Project Structure

```text
├── index.html          # Semantic HTML5 dashboard shell & drawer markup
├── src/
│   ├── styles.css      # Pure CSS3 Grid & Flexbox responsive styles
│   ├── data.js         # Sample e-commerce orders dataset
│   ├── dom.js          # Safe DOM helpers (createElement, textContent, DocumentFragment)
│   └── main.js         # Filtering, KPI calculations, sorting, CSV export & UI wiring
├── package.json        # Optional Vite dev server configuration
└── README.md           # Project documentation
```

---

## How to Run Locally

Because the application uses standard ES modules (`<script type="module" src="/src/main.js">`) with zero build-time framework dependencies, you can run it using **any static file server** or via Vite.

### Option 1: Using Python (No Node.js required)

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Option 2: Using `npx serve`

```bash
npx serve .
```

### Option 3: Using Vite (Included in `package.json`)

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production bundle in `dist/`:

```bash
npm run build
```

---

## How to Push to GitHub

1. **Create a new repository on GitHub** (do not initialize it with a README or `.gitignore` since this project already includes them).

2. **Initialize Git and commit your files locally**:

   ```bash
   git init
   git add .
   git commit -m "Add Level 1 e-commerce orders dashboard"
   ```

3. **Connect your local repository to GitHub and push**:

   Replace `<YOUR_USERNAME>` and `<YOUR_REPO_NAME>` with your GitHub account and repository name:

   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```

4. **Verify on GitHub**: Refresh your repository page on GitHub to confirm `index.html`, `src/`, and `README.md` are uploaded.
