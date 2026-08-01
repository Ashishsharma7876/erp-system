Your frontend calls an API at `http://localhost:8000/api`.

Expected routes (based on frontend)

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/dashboard/stats`
- `GET /api/dashboard/sales-chart`
- `GET /api/dashboard/revenue-chart`
- `GET/POST/DELETE /api/hr/employees` (+ `/api/hr/employees/:id`)
- `POST /api/hr/payroll/:id`
- `GET/POST /api/finance/transactions`
- `GET/POST/DELETE /api/inventory/products` (+ `/api/inventory/products/:id`)
- `GET/POST /api/sales/orders`
- `GET/POST /api/purchase/vendors`
- `GET/POST /api/purchase/orders`
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/role`
- `PUT /api/admin/users/:id/status`
- `DELETE /api/admin/users/:id`

Suggested structure

- `backend/app/main.py`: app entrypoint
- `backend/app/routers/*`: route groups (auth, hr, finance, inventory, sales, purchase, admin, dashboard)
- `backend/app/models/*`: db models / schemas
- `backend/app/services/*`: business logic

