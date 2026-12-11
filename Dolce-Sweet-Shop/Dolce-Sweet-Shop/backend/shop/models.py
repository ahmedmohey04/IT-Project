from django.conf import settings
from django.db import models


class Sweet(models.Model):
    class Category(models.TextChoices):
        TIRAMISU = 'Tiramisu'
        CAKES = 'Cakes'
        CHEESECAKE = 'Cheesecake'
        ORIENTAL = 'Oriental'
        PASTRIES = 'Pastries'
        COOKIES = 'Cookies'
        CHOCOLATE = 'Chocolate'

    slug = models.SlugField(unique=True, help_text='Stable ID used by the frontend, e.g. classic-tiramisu')
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.CAKES)
    price = models.PositiveIntegerField(help_text='Price in EGP')
    size = models.CharField(max_length=60, blank=True, help_text='e.g. "1 cup", "Box of 6", "Whole cake (8 slices)"')
    tag = models.CharField(max_length=60, blank=True, default='Fresh today')
    flavor = models.CharField(max_length=80, blank=True, help_text='e.g. "Coffee & mascarpone"')
    emoji = models.CharField(max_length=8, blank=True, default='🍰', help_text='Shown if the photo fails to load')
    image = models.ImageField(upload_to='sweets/', blank=True)
    image_url = models.URLField(blank=True, help_text='Used if no image is uploaded')
    alt = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    is_published = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0, help_text='Lower numbers appear first ("Featured" sort)')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position', '-created_at']

    def __str__(self):
        return self.name


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'New'
        PREPARING = 'preparing', 'Preparing'
        OUT_FOR_DELIVERY = 'out_for_delivery', 'Out for delivery'
        DELIVERED = 'delivered', 'Delivered'
        CANCELLED = 'cancelled', 'Cancelled'

    class PaymentMethod(models.TextChoices):
        CARD = 'card', 'Credit / debit card'
        WALLET = 'wallet', 'Mobile wallet'
        CASH = 'cash', 'Cash on delivery'

    class PaymentStatus(models.TextChoices):
        PENDING = 'pending', 'Pending (pay on delivery)'
        PAID = 'paid', 'Paid'
        REFUNDED = 'refunded', 'Refunded'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='orders')
    customer_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    address = models.CharField(max_length=300)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    payment_method = models.CharField(max_length=10, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    payment_status = models.CharField(max_length=10, choices=PaymentStatus.choices, default=PaymentStatus.PENDING)
    payment_reference = models.CharField(max_length=40, blank=True, help_text='e.g. "Visa •••• 4242"')
    subtotal = models.PositiveIntegerField(default=0)
    delivery_fee = models.PositiveIntegerField(default=0)
    total = models.PositiveIntegerField(default=0, help_text='Subtotal + delivery (EGP)')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def number(self):
        return f'SW-{self.pk:05d}' if self.pk else 'SW-?????'

    def __str__(self):
        return f'{self.number} · {self.customer_name}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    sweet = models.ForeignKey(Sweet, null=True, blank=True, on_delete=models.SET_NULL, related_name='order_items')
    sweet_name = models.CharField(max_length=200, help_text='Snapshot of the name when ordered')
    unit_price = models.PositiveIntegerField(help_text='Price (EGP) when the order was placed')
    quantity = models.PositiveSmallIntegerField(default=1)

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f'{self.quantity} × {self.sweet_name}'
