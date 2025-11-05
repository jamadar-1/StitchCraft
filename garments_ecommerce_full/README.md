StitchCraft — Full E-commerce (Frontend + Backend + SQLite + Payment Simulator)

How to run (requires Node.js):
1. Unzip the folder.
2. In the project root, install dependencies:
   npm install
3. Start the server:
   npm start
   The server serves static site and APIs on http://localhost:4000

APIs:
- GET /api/products -> returns product list (served from data/products.json)
- POST /api/checkout -> create order and simulate payment.
  Payload: { customer: {...}, items: [...], total: number, payment_method: 'card'|'upi'|'cod' }
  Response: { order_id: 'SC...', status: 'paid'|'pending'|'failed' }

Admin:
- Open /admin.html
- Use admin password: admin123 (the admin dashboard calls /api/admin/orders with header x-admin-pwd)

Run without backend:
- You can still run the frontend only by opening public/index.html, but checkout will fallback to a bundled client-only flow.

Notes:
- Product images are offline SVGs in /public/images
- Orders are stored in SQLite at /data/store.db when server runs
- This is a demo. For production: add proper auth, validation, HTTPS, and a stable DB.
