import json
import re
import sqlite3
import webbrowser
from contextlib import closing
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4


HOST = "127.0.0.1"
PORT = 8000
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "orders.sqlite3"

PRODUCTS = [
    {
        "id": 1,
        "name": "Sunrise Mug",
        "category": "Home",
        "description": "A cheerful ceramic mug for your morning ritual.",
        "price": 499,
        "icon": "☕",
    },
    {
        "id": 2,
        "name": "Everyday Tote",
        "category": "Accessories",
        "description": "A roomy, reusable tote for days on the go.",
        "price": 799,
        "icon": "👜",
    },
    {
        "id": 3,
        "name": "Soft Glow Candle",
        "category": "Home",
        "description": "A warm, cozy scent to make your space feel yours.",
        "price": 599,
        "icon": "🕯️",
    },
    {
        "id": 4,
        "name": "Pocket Notebook",
        "category": "Stationery",
        "description": "A handy little place for your next big idea.",
        "price": 299,
        "icon": "📓",
    },
    {
        "id": 5,
        "name": "Weekend Bottle",
        "category": "Accessories",
        "description": "A sturdy bottle to bring along wherever you go.",
        "price": 899,
        "icon": "🧴",
    },
    {
        "id": 6,
        "name": "Desk Buddy Planter",
        "category": "Home",
        "description": "A little green touch for your desk or windowsill.",
        "price": 699,
        "icon": "🪴",
    },
    {
        "id": 7,
        "name": "Color Pop Socks",
        "category": "Accessories",
        "description": "Comfy everyday socks with a brighter side.",
        "price": 349,
        "icon": "🧦",
    },
    {
        "id": 8,
        "name": "Daily Planner",
        "category": "Stationery",
        "description": "Keep your plans simple and your days on track.",
        "price": 549,
        "icon": "🗓️",
    },
    {"id": 9, "name": "Wireless Earbuds", "category": "Electronics", "description": "Compact earbuds with clear sound and a portable charging case.", "price": 2499, "icon": "🎧"},
    {"id": 10, "name": "Smart Watch", "category": "Electronics", "description": "Track activity, notifications, and your daily routine.", "price": 4999, "icon": "⌚"},
    {"id": 11, "name": "Portable Speaker", "category": "Electronics", "description": "Take big, balanced sound to any room or outing.", "price": 1799, "icon": "🔊"},
    {"id": 12, "name": "Classic Sneakers", "category": "Fashion", "description": "Lightweight everyday sneakers for work and weekends.", "price": 2999, "icon": "👟"},
    {"id": 13, "name": "Cotton T-Shirt", "category": "Fashion", "description": "A soft, breathable essential for everyday wear.", "price": 799, "icon": "👕"},
    {"id": 14, "name": "Everyday Watch", "category": "Fashion", "description": "A simple polished watch for a timeless look.", "price": 1499, "icon": "⌚"},
    {"id": 15, "name": "Skincare Gift Set", "category": "Beauty", "description": "A gentle cleanser, serum, and moisturizer routine.", "price": 1299, "icon": "🧴"},
    {"id": 16, "name": "Makeup Palette", "category": "Beauty", "description": "Versatile everyday shades for a natural or bold look.", "price": 999, "icon": "💄"},
    {"id": 17, "name": "Luxury Perfume", "category": "Beauty", "description": "A fresh floral fragrance with a warm finish.", "price": 1899, "icon": "🌸"},
    {"id": 18, "name": "Yoga Mat", "category": "Sports", "description": "A cushioned, non-slip mat for yoga and stretching.", "price": 1499, "icon": "🧘"},
    {"id": 19, "name": "Resistance Bands", "category": "Sports", "description": "Five resistance levels for flexible at-home workouts.", "price": 699, "icon": "🏋️"},
    {"id": 20, "name": "Badminton Racket", "category": "Sports", "description": "A lightweight racket for quick games and practice.", "price": 1199, "icon": "🏸"},
    {"id": 21, "name": "Mystery Novel", "category": "Books", "description": "A gripping story filled with clues and unexpected turns.", "price": 449, "icon": "📚"},
    {"id": 22, "name": "Cookbook", "category": "Books", "description": "Easy recipes for comforting meals and entertaining.", "price": 699, "icon": "🍳"},
    {"id": 23, "name": "Children's Storybook", "category": "Books", "description": "A colorful illustrated adventure for young readers.", "price": 399, "icon": "📖"},
    {"id": 24, "name": "Building Blocks", "category": "Toys", "description": "Creative building pieces for imaginative play.", "price": 1299, "icon": "🧱"},
    {"id": 25, "name": "Robot Toy", "category": "Toys", "description": "A programmable robot with lights and action modes.", "price": 1999, "icon": "🤖"},
    {"id": 26, "name": "Board Game", "category": "Toys", "description": "A fun strategy game for family and friends.", "price": 899, "icon": "🎲"},
    {"id": 27, "name": "Healthy Snack Box", "category": "Groceries", "description": "A mix of roasted nuts, seeds, and dried fruit.", "price": 599, "icon": "🥜"},
    {"id": 28, "name": "Premium Coffee", "category": "Groceries", "description": "Freshly roasted beans with chocolate and caramel notes.", "price": 749, "icon": "🫘"},
    {"id": 29, "name": "Breakfast Cereal", "category": "Groceries", "description": "Crunchy whole-grain cereal for a quick morning meal.", "price": 349, "icon": "🥣"},
    {"id": 30, "name": "Kitchen Tool Set", "category": "Kitchen", "description": "Useful utensils to make everyday cooking easier.", "price": 1099, "icon": "🍴"},
    {"id": 31, "name": "Insulated Lunch Box", "category": "Kitchen", "description": "Keep lunches fresh while traveling or at work.", "price": 1299, "icon": "🍱"},
    {"id": 32, "name": "Pet Food Bowl", "category": "Pet Supplies", "description": "A sturdy, easy-clean bowl for food or water.", "price": 449, "icon": "🐾"},
    {"id": 33, "name": "Car Phone Mount", "category": "Automotive", "description": "A secure dashboard mount for safer navigation.", "price": 699, "icon": "🚗"},
    {"id": 34, "name": "Garden Tool Kit", "category": "Garden", "description": "Essential hand tools for pots, beds, and balconies.", "price": 999, "icon": "🌱"},
]


class ShopRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, status_code, data):
        response = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(response)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(response)

    def do_GET(self):
        request_path = urlsplit(self.path).path
        if request_path == "/":
            self.send_response(302)
            self.send_header("Location", "/fire_it_up.html")
            self.end_headers()
            return
        if request_path == "/api/products":
            self.send_json(200, PRODUCTS)
            return
        if request_path in ("/fire_it_up.html", "/style.css", "/fire_it_up.js"):
            self.path = request_path
            super().do_GET()
            return
        self.send_json(404, {"error": "Page not found."})

    def do_POST(self):
        if urlsplit(self.path).path != "/api/orders":
            self.send_json(404, {"error": "Endpoint not found."})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "Invalid request size."})
            return

        if content_length <= 0 or content_length > 20000:
            self.send_json(400, {"error": "Order details are missing or too large."})
            return

        try:
            order = json.loads(self.rfile.read(content_length).decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "Order details must be valid JSON."})
            return

        if not isinstance(order, dict):
            self.send_json(400, {"error": "Invalid order details."})
            return

        name = order.get("name")
        email = order.get("email")
        address = order.get("address")
        items = order.get("items")
        if not all(isinstance(value, str) and value.strip() for value in (name, email, address)):
            self.send_json(400, {"error": "Name, email, and delivery address are required."})
            return
        if len(name) > 80 or len(email) > 254 or len(address) > 300:
            self.send_json(400, {"error": "One or more order fields are too long."})
            return
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email.strip()):
            self.send_json(400, {"error": "Enter a valid email address."})
            return
        if not isinstance(items, list) or not items or len(items) > len(PRODUCTS):
            self.send_json(400, {"error": "Your cart is empty or invalid."})
            return

        product_prices = {product["id"]: product["price"] for product in PRODUCTS}
        seen_ids = set()
        total = 0
        for item in items:
            if not isinstance(item, dict):
                self.send_json(400, {"error": "Invalid item in cart."})
                return
            product_id = item.get("id")
            quantity = item.get("quantity")
            if (not isinstance(product_id, int) or isinstance(product_id, bool)
                    or product_id not in product_prices or product_id in seen_ids):
                self.send_json(400, {"error": "A cart item is invalid."})
                return
            if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity < 1 or quantity > 99:
                self.send_json(400, {"error": "Item quantities must be between 1 and 99."})
                return
            seen_ids.add(product_id)
            total += product_prices[product_id] * quantity

        order_reference = uuid4().hex[:10].upper()
        try:
            with closing(sqlite3.connect(DATABASE_PATH)) as database, database:
                database.execute("PRAGMA foreign_keys = ON")
                database.execute(
                    """
                    CREATE TABLE IF NOT EXISTS orders (
                        id INTEGER PRIMARY KEY,
                        order_reference TEXT NOT NULL UNIQUE,
                        customer_name TEXT NOT NULL,
                        customer_email TEXT NOT NULL,
                        delivery_address TEXT NOT NULL,
                        total INTEGER NOT NULL,
                        status TEXT NOT NULL,
                        payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery',
                        created_at TEXT NOT NULL
                    )
                    """
                )
                order_columns = {
                    column[1] for column in database.execute("PRAGMA table_info(orders)")
                }
                if "payment_method" not in order_columns:
                    database.execute(
                        "ALTER TABLE orders ADD COLUMN payment_method "
                        "TEXT NOT NULL DEFAULT 'cash_on_delivery'"
                    )
                database.execute(
                    """
                    CREATE TABLE IF NOT EXISTS order_items (
                        id INTEGER PRIMARY KEY,
                        order_id INTEGER NOT NULL REFERENCES orders(id),
                        product_id INTEGER NOT NULL,
                        product_name TEXT NOT NULL,
                        unit_price INTEGER NOT NULL,
                        quantity INTEGER NOT NULL
                    )
                    """
                )
                cursor = database.execute(
                    """
                    INSERT INTO orders (
                        order_reference, customer_name, customer_email,
                        delivery_address, total, status, payment_method, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        order_reference,
                        name.strip(),
                        email.strip(),
                        address.strip(),
                        total,
                        "pending",
                        "cash_on_delivery",
                        datetime.now(timezone.utc).isoformat(),
                    ),
                )
                order_database_id = cursor.lastrowid
                for item in items:
                    product = next(product for product in PRODUCTS if product["id"] == item["id"])
                    database.execute(
                        """
                        INSERT INTO order_items (
                            order_id, product_id, product_name, unit_price, quantity
                        ) VALUES (?, ?, ?, ?, ?)
                        """,
                        (
                            order_database_id,
                            product["id"],
                            product["name"],
                            product["price"],
                            item["quantity"],
                        ),
                    )
        except sqlite3.Error:
            self.send_json(500, {"error": "Your order could not be saved. Please try again."})
            return

        self.send_json(201, {
            "order_id": order_reference,
            "total": total,
            "message": "Order saved. Payment has not been processed.",
        })


if __name__ == "__main__":
    print("FIRE IT UP is running at http://{}:{}/fire_it_up.html".format(HOST, PORT))
    server = ThreadingHTTPServer((HOST, PORT), ShopRequestHandler)
    webbrowser.open("http://{}:{}/".format(HOST, PORT))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping FIRE IT UP server.")
        server.server_close()