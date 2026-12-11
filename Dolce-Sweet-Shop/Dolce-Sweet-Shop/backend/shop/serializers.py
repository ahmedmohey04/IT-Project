import re
from datetime import date

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from .models import Order, OrderItem, Sweet

User = get_user_model()


# --------------------------------------------------------------------------
# Catalogue
# --------------------------------------------------------------------------
class SweetSerializer(serializers.ModelSerializer):
    """Outputs exactly the fields the sweet-shop frontend reads."""
    id = serializers.CharField(source='slug')
    image = serializers.SerializerMethodField()
    alt = serializers.SerializerMethodField()

    class Meta:
        model = Sweet
        fields = ['id', 'name', 'category', 'price', 'size', 'tag', 'flavor', 'emoji',
                  'image', 'alt', 'description']

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url

    def get_alt(self, obj):
        return obj.alt or obj.name


# --------------------------------------------------------------------------
# Accounts
# --------------------------------------------------------------------------
def user_payload(user):
    return {'username': user.username, 'name': user.first_name or user.username, 'email': user.email}


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Please enter your name.')
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists. Please log in.')
        return value

    def validate(self, attrs):
        validate_password(attrs['password'], User(username=attrs['email'], email=attrs['email'], first_name=attrs['name']))
        return attrs

    def create(self, validated):
        return User.objects.create_user(
            username=validated['email'], email=validated['email'],
            password=validated['password'], first_name=validated['name'],
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['email'].strip().lower(), password=attrs['password'])
        if user is None:
            # Also allow staff accounts created with createsuperuser (username may not be an email).
            user = authenticate(username=attrs['email'].strip(), password=attrs['password'])
        if user is None or not user.is_active:
            raise serializers.ValidationError('Wrong email or password.')
        attrs['user'] = user
        return attrs


# --------------------------------------------------------------------------
# Checkout & payment
# --------------------------------------------------------------------------
def luhn_ok(number):
    total, parity = 0, len(number) % 2
    for i, ch in enumerate(number):
        d = int(ch)
        if i % 2 == parity:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def card_brand(number):
    if number.startswith('4'):
        return 'Visa'
    if re.match(r'^(5[1-5]|2[2-7])', number):
        return 'Mastercard'
    if number.startswith('5078'):
        return 'Meeza'
    if re.match(r'^3[47]', number):
        return 'Amex'
    return 'Card'


class OrderItemInput(serializers.Serializer):
    id = serializers.CharField(max_length=100)
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class PaymentInput(serializers.Serializer):
    method = serializers.ChoiceField(choices=Order.PaymentMethod.choices)
    # Card fields (only for method == card). The full number is checked and then thrown away:
    # only the brand and the last 4 digits are stored.
    card_name = serializers.CharField(required=False, allow_blank=True, max_length=120)
    card_number = serializers.CharField(required=False, allow_blank=True, max_length=30)
    expiry = serializers.CharField(required=False, allow_blank=True, max_length=7)
    cvv = serializers.CharField(required=False, allow_blank=True, max_length=4)
    # Wallet fields (Vodafone Cash, InstaPay, ...)
    wallet_phone = serializers.CharField(required=False, allow_blank=True, max_length=30)

    def validate(self, attrs):
        method = attrs['method']
        if method == Order.PaymentMethod.CARD:
            number = re.sub(r'\D', '', attrs.get('card_number', ''))
            if not number:
                raise serializers.ValidationError('Please enter a card number.')
            last4 = number[-4:].rjust(4, '•')
            attrs['reference'] = f'{card_brand(number)} •••• {last4}'
        elif method == Order.PaymentMethod.WALLET:
            phone = re.sub(r'\D', '', attrs.get('wallet_phone', ''))
            if not phone:
                raise serializers.ValidationError('Please enter a wallet number.')
            attrs['reference'] = f'Wallet •••• {phone[-4:].rjust(4, "•")}'
        else:
            attrs['reference'] = 'Cash on delivery'
        # Never keep sensitive data around.
        for key in ('card_number', 'cvv', 'expiry'):
            attrs.pop(key, None)
        return attrs


class OrderCreateSerializer(serializers.Serializer):
    """Validates a checkout request. Prices always come from the database, never from the browser."""
    customer_name = serializers.CharField(max_length=120)
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField(max_length=300)
    notes = serializers.CharField(required=False, allow_blank=True, max_length=1000, default='')
    items = OrderItemInput(many=True)
    payment = PaymentInput()

    def validate_customer_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Please enter your name.')
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not re.fullmatch(r'\+?[0-9][0-9\s\-]{7,19}', value):
            raise serializers.ValidationError('Please enter a valid phone number.')
        return value

    def validate_address(self, value):
        value = value.strip()
        if len(value) < 5:
            raise serializers.ValidationError('Please enter your delivery address.')
        return value

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('Your cart is empty.')
        if len(items) > 30:
            raise serializers.ValidationError('Too many different items in one order.')
        merged = {}
        for item in items:
            merged[item['id']] = merged.get(item['id'], 0) + item['quantity']
        sweets = {s.slug: s for s in Sweet.objects.filter(slug__in=merged, is_published=True)}
        if any(slug not in sweets for slug in merged):
            raise serializers.ValidationError('Some sweets are no longer available. Please refresh the page.')
        return [(sweets[slug], min(qty, 20)) for slug, qty in merged.items()]

    @transaction.atomic
    def create(self, validated):
        lines = validated['items']
        payment = validated['payment']
        subtotal = sum(s.price * q for s, q in lines)
        fee = settings.SHOP_DELIVERY_FEE if subtotal < settings.SHOP_FREE_DELIVERY_FROM else 0
        paid_online = payment['method'] in (Order.PaymentMethod.CARD, Order.PaymentMethod.WALLET)
        order = Order.objects.create(
            user=self.context['request'].user,
            customer_name=validated['customer_name'],
            phone=validated['phone'],
            address=validated['address'],
            notes=validated.get('notes', ''),
            payment_method=payment['method'],
            # DEMO: no real payment gateway is called. Plug Paymob / Stripe / Fawry in here.
            payment_status=Order.PaymentStatus.PAID if paid_online else Order.PaymentStatus.PENDING,
            payment_reference=payment['reference'],
            subtotal=subtotal,
            delivery_fee=fee,
            total=subtotal + fee,
        )
        OrderItem.objects.bulk_create([
            OrderItem(order=order, sweet=s, sweet_name=s.name, unit_price=s.price, quantity=q) for s, q in lines
        ])
        return order
