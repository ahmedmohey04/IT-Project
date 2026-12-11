from django.db import migrations, models
import django.db.models.deletion
from django.conf import settings


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='Sweet',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('slug', models.SlugField(help_text='Stable ID used by the frontend, e.g. classic-tiramisu', unique=True)),
                ('name', models.CharField(max_length=100)),
                ('category', models.CharField(choices=[('Tiramisu', 'Tiramisu'), ('Cakes', 'Cakes'), ('Cheesecake', 'Cheesecake'), ('Oriental', 'Oriental'), ('Pastries', 'Pastries'), ('Cookies', 'Cookies'), ('Chocolate', 'Chocolate')], default='Cakes', max_length=30)),
                ('price', models.PositiveIntegerField(help_text='Price in EGP')),
                ('size', models.CharField(blank=True, help_text='e.g. "1 cup", "Box of 6", "Whole cake (8 slices)"', max_length=60)),
                ('tag', models.CharField(blank=True, default='Fresh today', max_length=60)),
                ('flavor', models.CharField(blank=True, help_text='e.g. "Coffee & mascarpone"', max_length=80)),
                ('emoji', models.CharField(blank=True, default='🍰', help_text='Shown if the photo fails to load', max_length=8)),
                ('image', models.ImageField(blank=True, upload_to='sweets/')),
                ('image_url', models.URLField(blank=True, help_text='Used if no image is uploaded')),
                ('alt', models.CharField(blank=True, max_length=200)),
                ('description', models.TextField(blank=True)),
                ('is_published', models.BooleanField(default=True)),
                ('position', models.PositiveIntegerField(default=0, help_text='Lower numbers appear first ("Featured" sort)')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
            options={'ordering': ['position', '-created_at']},
        ),
        migrations.CreateModel(
            name='Order',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('customer_name', models.CharField(max_length=120)),
                ('phone', models.CharField(max_length=30)),
                ('address', models.CharField(max_length=300)),
                ('notes', models.TextField(blank=True)),
                ('status', models.CharField(choices=[('new', 'New'), ('preparing', 'Preparing'), ('out_for_delivery', 'Out for delivery'), ('delivered', 'Delivered'), ('cancelled', 'Cancelled')], default='new', max_length=20)),
                ('payment_method', models.CharField(choices=[('card', 'Credit / debit card'), ('wallet', 'Mobile wallet'), ('cash', 'Cash on delivery')], default='cash', max_length=10)),
                ('payment_status', models.CharField(choices=[('pending', 'Pending (pay on delivery)'), ('paid', 'Paid'), ('refunded', 'Refunded')], default='pending', max_length=10)),
                ('payment_reference', models.CharField(blank=True, help_text='e.g. "Visa •••• 4242"', max_length=40)),
                ('subtotal', models.PositiveIntegerField(default=0)),
                ('delivery_fee', models.PositiveIntegerField(default=0)),
                ('total', models.PositiveIntegerField(default=0, help_text='Subtotal + delivery (EGP)')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('user', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='orders', to=settings.AUTH_USER_MODEL)),
            ],
            options={'ordering': ['-created_at']},
        ),
        migrations.CreateModel(
            name='OrderItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('sweet_name', models.CharField(help_text='Snapshot of the name when ordered', max_length=200)),
                ('unit_price', models.PositiveIntegerField(help_text='Price (EGP) when the order was placed')),
                ('quantity', models.PositiveSmallIntegerField(default=1)),
                ('order', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='items', to='shop.order')),
                ('sweet', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='order_items', to='shop.sweet')),
            ],
        ),
    ]
