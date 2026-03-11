from rest_framework import serializers
from .models import Event


class EventSerializer(serializers.ModelSerializer):
    participant_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()

    class Meta:
        model = Event
        fields = '__all__'

    def validate(self, data):
        start = data.get('start_date')
        end = data.get('end_date')
        if start and end and end <= start:
            raise serializers.ValidationError({"end_date": "end_date must be after start_date."})
        return data


class EventListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    participant_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()

    class Meta:
        model = Event
        fields = ['id', 'title', 'location', 'start_date', 'end_date', 'status',
                  'max_participants', 'participant_count', 'is_full']
