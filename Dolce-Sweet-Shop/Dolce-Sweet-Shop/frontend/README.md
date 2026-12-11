# Dolce Sweet Shop frontend

A responsive, dependency-free sweet shop frontend using HTML, CSS, and vanilla JavaScript.

## Features
- **Login / Sign up gate** at the start of the site (with token auth when connected to Django, or browser `localStorage` in demo mode).
- **Sweet shop menu** featuring Classic Tiramisu, Lotus Tiramisu Cup, cakes, cheesecakes, pastries, cookies, chocolates, and oriental sweets, with category chips, search, price filter, sorting, and favourites.
- **Cart & 3-step checkout**: Cart (with quantity steppers) → Delivery details → Payment (Card with live card preview & Luhn check, Mobile Wallet, or Cash on Delivery) → Order confirmation receipt.

## Run
- **With Django**: run `python manage.py runserver` in `backend/` and open `http://localhost:8000`.
- **Standalone demo**: set `apiBaseUrl: ''` in `config.js` (or open `index.html` directly; it automatically falls back to demo mode if the backend is unreachable).
