from rest_framework import serializers
from django.db import IntegrityError
from .models import Registration
from events.serializers import EventListSerializer
from participants.serializers import ParticipantSerializer


class RegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Registration
        fields = '__all__'

    def validate(self, data):
        event = data.get('event')
        participant = data.get('participant')

        # Check duplicate (for create)
        if self.instance is None:
            if Registration.objects.filter(event=event, participant=participant).exists():
                raise serializers.ValidationError(
                    "This participant is already registered for this event."
                )

        if event and event.status == 'cancelled':
            raise serializers.ValidationError("Cannot register for a cancelled event.")

        if event and event.is_full and data.get('status', 'confirmed') == 'confirmed':
            raise serializers.ValidationError(f"Event '{event.title}' is full.")

        return data


class RegistrationDetailSerializer(serializers.ModelSerializer):
    event = EventListSerializer(read_only=True)
    participant = ParticipantSerializer(read_only=True)

    class Meta:
        model = Registration
        fields = '__all__'
