from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Participant
from .serializers import ParticipantSerializer
from events.permissions import IsAdminOrReadOnly


class ParticipantViewSet(viewsets.ModelViewSet):
    queryset = Participant.objects.all()
    serializer_class = ParticipantSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'email']
    ordering_fields = ['last_name', 'email', 'created_at']
    ordering = ['last_name']
