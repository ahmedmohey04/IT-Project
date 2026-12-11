# Dolce Sweet Shop backend (Django + DRF)

Serves the sweet shop menu, customer accounts (token auth), and checkout/payment orders.

## Run
```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_sweets        # loads the 16 demo sweets (tiramisu, cakes, etc.)
if seed_sweets fails then 
python manage.py showmigrations inventory to check for migration status it should say "[  ]" which indicates empty seeding

then run python manage.py makemigrations inventory 
it act like force migration 

then run seed_sweets again
python manage.py createsuperuser    # for /admin
python manage.py runserver          # http://localhost:8000
```

## Endpoints
- `GET /api/sweets` – JSON array of published sweets
- `GET /api/sweets/<id>` – single sweet
- `POST /api/auth/register` – `{name, email, password}` → `{token, user}`
- `POST /api/auth/login` – `{email, password}` → `{token, user}`
- `GET /api/auth/me` – current user (`Authorization: Token <key>`)
- `POST /api/auth/logout` – invalidates the token
- `POST /api/orders` – creates an order with delivery & payment details (requires auth)

## Notes
- `price`, `subtotal`, `delivery_fee`, and `total` are integers in EGP.
- Demo payment validates card numbers (Luhn), expiry, and CVV, then stores only the brand and last 4 digits (`payment_reference`). Plug Paymob / Stripe / Fawry into `OrderCreateSerializer.create` for live payments.
