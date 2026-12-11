/*
  Dolce Sweet Shop frontend settings.

  apiBaseUrl
    '/api'  -> used when Django serves the site (python manage.py runserver).
    ''      -> always use the built-in demo menu, demo login and demo payment
               (handy when you just double-click index.html).
    If the backend can't be reached, the site falls back to demo mode automatically.

  deliveryFee / freeDeliveryFrom are in EGP and should match the backend settings.
*/
window.SHOP_CONFIG = {
  locale: 'en-EG',
  currency: 'EGP',
  apiBaseUrl: '/api',
  deliveryFee: 40,
  freeDeliveryFrom: 1000
};
