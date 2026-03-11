from django.db import models
from django.core.exceptions import ValidationError


class Registration(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
    ]

    event = models.ForeignKey(
        'events.Event',
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    participant = models.ForeignKey(
        'participants.Participant',
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    registered_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = [['event', 'participant']]  # No duplicate registrations
        ordering = ['-registered_at']

    def __str__(self):
        return f"{self.participant} → {self.event}"

    def clean(self):
        # Business rule: cannot register to a cancelled event
        if self.event.status == 'cancelled':
            raise ValidationError("Cannot register for a cancelled event.")
        # Business rule: cannot register to a full event
        if self.event.is_full and self.status == 'confirmed':
            raise ValidationError(f"Event '{self.event.title}' is full.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
