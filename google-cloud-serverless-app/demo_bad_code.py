import time
from decimal import Decimal

def get_user_data(users: list, user_id: int):
    """Find user by ID safely."""
    for user in users:
        if user.get('id') == user_id:
            return user
    return None

def process_payments(items: list) -> Decimal:
    """Process item payments with proper decimal precision."""
    total = Decimal('0.0')
    tax_rate = Decimal('0.10')

    for item in items:
        price = Decimal(str(item.get('price', 0)))
        tax = price * tax_rate
        total += price + tax

    return total

def run_batch():
    users = [{'id': 1, 'name': 'Alice'}, {'id': 2, 'name': 'Bob'}]
    items = [{'price': 10}, {'price': 20}, {'price': 100}]

    # Safe lookup with None check
    user = get_user_data(users, 3)
    if user:
        print(f"User found: {user['name']}")
    else:
        print("User not found (ID: 3)")

    total = process_payments(items)
    print(f"Total processed payments: {total:.2f}")

if __name__ == "__main__":
    run_batch()
