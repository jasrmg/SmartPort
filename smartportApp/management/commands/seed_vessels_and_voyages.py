from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import UserProfile
from smartportApp.models import Port, Vessel, Voyage


class Command(BaseCommand):
  help = "Seed 10 vessels and 8 voyages for testing. Safe to run more than once."

  def handle(self, *args, **options):
    creator = UserProfile.objects.filter(role="admin").first()
    if not creator:
      self.stdout.write(self.style.ERROR("No admin user found to assign as creator."))
      return

    port_ids = list(Port.objects.order_by("port_id").values_list("port_id", flat=True))
    if len(port_ids) < 2:
      self.stdout.write(self.style.ERROR("You need at least 2 ports in the Port table."))
      return

    vessels = []
    vessels_created = 0
    for index in range(1, 11):
      vessel, created = self._vessel(index, creator)
      vessels.append(vessel)
      vessels_created += int(created)

    self.stdout.write(self.style.SUCCESS(
      f"Vessels ready: {vessels_created} created, {len(vessels) - vessels_created} already present."
    ))

    voyages_created = 0
    for index in range(8):
      _, created = self._voyage(index, vessels[index], port_ids)
      voyages_created += int(created)

    self.stdout.write(self.style.SUCCESS(
      f"Voyages ready: {voyages_created} created, {8 - voyages_created} already present."
    ))

  def _vessel(self, index, creator):
    name = f"Vessel {index}"
    existing = Vessel.objects.filter(name=name).order_by("vessel_id").first()
    if existing:
      return existing, False

    vessel = Vessel.objects.create(
      name=name,
      imo=f"SEED{index:07d}",
      vessel_type=Vessel.VesselType.CONTAINER,
      status=Vessel.VesselStatus.AVAILABLE,
      capacity=10000 + (index * 1000),
      created_by=creator,
    )
    return vessel, True

  def _voyage(self, index, vessel, port_ids):
    departure = timezone.now() - timedelta(days=3 + index)
    eta = departure + timedelta(hours=48)
    voyage, created = Voyage.objects.get_or_create(
      voyage_number=f"VOY-{1000 + index}",
      defaults={
        "vessel": vessel,
        "departure_port_id": port_ids[index % len(port_ids)],
        "arrival_port_id": port_ids[(index + 1) % len(port_ids)],
        "departure_date": departure,
        "eta": eta,
        "arrival_date": eta + timedelta(hours=2),
        "status": Voyage.VoyageStatus.ASSIGNED,
      },
    )
    return voyage, created
