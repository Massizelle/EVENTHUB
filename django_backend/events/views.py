from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Event
from .serializers import EventSerializer, EventListSerializer
from .filters import EventFilter
from .permissions import IsAdminOrReadOnly


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EventFilter
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['start_date', 'end_date', 'title', 'created_at']
    ordering = ['-start_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return EventListSerializer
        return EventSerializer

    @action(detail=True, methods=['get'], url_path='participants')
    def participants(self, request, pk=None):
        """List all confirmed participants of an event."""
        from participants.serializers import ParticipantSerializer
        event = self.get_object()
        confirmed = event.registrations.filter(status='confirmed').select_related('participant')
        participants = [r.participant for r in confirmed]
        serializer = ParticipantSerializer(participants, many=True)
        return Response(serializer.data)
