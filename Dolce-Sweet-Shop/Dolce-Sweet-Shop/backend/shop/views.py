from rest_framework import generics, status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework.views import APIView

from .models import Sweet
from .serializers import (LoginSerializer, OrderCreateSerializer, RegisterSerializer,
                          SweetSerializer, user_payload)


class SweetListView(generics.ListAPIView):
    """GET /api/sweets  ->  JSON array of published sweets."""
    serializer_class = SweetSerializer
    queryset = Sweet.objects.filter(is_published=True)
    permission_classes = [AllowAny]


class SweetDetailView(generics.RetrieveAPIView):
    """GET /api/sweets/<id>"""
    serializer_class = SweetSerializer
    queryset = Sweet.objects.filter(is_published=True)
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    lookup_url_kwarg = 'sweet_id'


# ---------------------------------------------------------------- accounts --
class RegisterView(APIView):
    """POST /api/auth/register  {name, email, password}  ->  {token, user}"""
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': user_payload(user)}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login  {email, password}  ->  {token, user}"""
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': user_payload(user)})


class MeView(APIView):
    """GET /api/auth/me  (Authorization: Token <key>)  ->  {user}"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'user': user_payload(request.user)})


class LogoutView(APIView):
    """POST /api/auth/logout  ->  deletes the token."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------ orders --
class OrderCreateView(APIView):
    """POST /api/orders  ->  creates a paid (or cash-on-delivery) order that staff see in the admin."""
    permission_classes = [IsAuthenticated]
    throttle_classes = [UserRateThrottle]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response({
            'order_number': order.number,
            'subtotal': order.subtotal,
            'delivery_fee': order.delivery_fee,
            'total': order.total,
            'payment_method': order.payment_method,
            'payment_status': order.payment_status,
            'payment_reference': order.payment_reference,
            'count': sum(i.quantity for i in order.items.all()),
        }, status=status.HTTP_201_CREATED)
