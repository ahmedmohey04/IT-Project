from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Order, Sweet

User = get_user_model()


class ShopFlowTests(APITestCase):
    def setUp(self):
        self.tiramisu = Sweet.objects.create(slug='classic-tiramisu', name='Classic Tiramisu', category='Tiramisu', price=165)
        self.cookies = Sweet.objects.create(slug='cookies', name='Cookies', category='Cookies', price=180)

    def register(self):
        res = self.client.post('/api/auth/register', {'name': 'Mona', 'email': 'mona@example.com', 'password': 'sweet-pass-2026'}, format='json')
        self.assertEqual(res.status_code, 201, res.content)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + res.data['token'])
        return res

    def order_payload(self, payment):
        return {
            'customer_name': 'Mona', 'phone': '01012345678', 'address': '12 Tahrir St, Cairo',
            'items': [{'id': 'classic-tiramisu', 'quantity': 2}, {'id': 'cookies', 'quantity': 1}],
            'payment': payment,
        }

    def test_menu_is_public(self):
        res = self.client.get('/api/sweets')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 2)

    def test_order_requires_login(self):
        res = self.client.post('/api/orders', self.order_payload({'method': 'cash'}), format='json')
        self.assertEqual(res.status_code, 401)

    def test_login_works(self):
        self.register()
        self.client.credentials()
        res = self.client.post('/api/auth/login', {'email': 'MONA@example.com', 'password': 'sweet-pass-2026'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('token', res.data)
        bad = self.client.post('/api/auth/login', {'email': 'mona@example.com', 'password': 'nope'}, format='json')
        self.assertEqual(bad.status_code, 400)

    def test_card_payment(self):
        self.register()
        res = self.client.post('/api/orders', self.order_payload({
            'method': 'card', 'card_name': 'Mona Ali', 'card_number': '4242 4242 4242 4242', 'expiry': '12/30', 'cvv': '123',
        }), format='json')
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get()
        self.assertEqual(order.subtotal, 165 * 2 + 180)
        self.assertEqual(order.total, order.subtotal + order.delivery_fee)
        self.assertEqual(order.payment_status, 'paid')
        self.assertEqual(order.payment_reference, 'Visa •••• 4242')
        self.assertEqual(order.user.email, 'mona@example.com')

    def test_any_card_numbers_accepted(self):
        self.register()
        res = self.client.post('/api/orders', self.order_payload({
            'method': 'card', 'card_name': '', 'card_number': '1234 5678 9012', 'expiry': '01/20', 'cvv': '99',
        }), format='json')
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get()
        self.assertEqual(order.payment_status, 'paid')
        self.assertEqual(order.payment_reference, 'Card •••• 9012')

    def test_cash_on_delivery(self):
        self.register()
        res = self.client.post('/api/orders', self.order_payload({'method': 'cash'}), format='json')
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(Order.objects.get().payment_status, 'pending')
