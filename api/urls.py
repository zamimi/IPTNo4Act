from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PatientsViewSet, DoctorsViewSet, AppointmentsViewSet, BookingViewSet

router = DefaultRouter()
router.register(r'patients', PatientsViewSet)
router.register(r'doctors', DoctorsViewSet)
router.register(r'appointments', AppointmentsViewSet)
router.register(r'bookings', BookingViewSet)

urlpatterns = [
    path('', include(router.urls)),
]