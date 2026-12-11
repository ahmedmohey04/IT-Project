from django.contrib import admin
from django.utils.html import format_html

from .models import Order, OrderItem, Sweet


@admin.register(Sweet)
class SweetAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'size', 'tag', 'is_published', 'position')
    list_filter = ('category', 'is_published')
    search_fields = ('name', 'flavor', 'description')
    list_editable = ('price', 'is_published', 'position')
    prepopulated_fields = {'slug': ('name',)}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    fields = ('sweet_name', 'quantity', 'unit_price', 'sweet')
    readonly_fields = ('sweet_name', 'quantity', 'unit_price', 'sweet')

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('number', 'customer_name', 'phone_link', 'sweets', 'total', 'payment_method',
                    'payment_status', 'status', 'created_at')
    list_filter = ('status', 'payment_method', 'payment_status', 'created_at')
    list_editable = ('status',)
    search_fields = ('customer_name', 'phone', 'address', 'user__email', 'items__sweet_name')
    date_hierarchy = 'created_at'
    inlines = [OrderItemInline]
    readonly_fields = ('number', 'user', 'customer_name', 'phone', 'address', 'notes', 'payment_method',
                       'payment_reference', 'subtotal', 'delivery_fee', 'total', 'created_at')
    fields = ('number', 'status', 'payment_status', 'user', 'customer_name', 'phone', 'address', 'notes',
              'payment_method', 'payment_reference', 'subtotal', 'delivery_fee', 'total', 'created_at')

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related('items')

    @admin.display(description='Phone')
    def phone_link(self, obj):
        return format_html('<a href="tel:{}">{}</a>', obj.phone, obj.phone)

    @admin.display(description='Sweets')
    def sweets(self, obj):
        return ', '.join(f'{i.quantity}× {i.sweet_name}' for i in obj.items.all())

    def has_add_permission(self, request):
        return False  # orders come from the website
