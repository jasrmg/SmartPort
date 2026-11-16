import os

from django.apps import AppConfig

class AccountsConfig(AppConfig):
  default_auto_field = 'django.db.models.BigAutoField'
  name = 'accounts'

  def ready(self):
    # collectstatic runs during the image build, before the Firebase key is mounted.
    if os.environ.get("SKIP_FIREBASE_INIT") == "1":
      return
    import smartport_project.firebase_config 
