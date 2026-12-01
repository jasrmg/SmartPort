import os

import firebase_admin
from firebase_admin import auth, credentials, firestore

# Pipeline runs set SKIP_FIREBASE_INIT and have no key file.
firestore_client = None
firebase_auth = auth
if os.environ.get("SKIP_FIREBASE_INIT") != "1":
  if not firebase_admin._apps:
    key = os.environ.get("FIREBASE_ADMIN_KEY", "firebase_service_account.json")
    cred = credentials.Certificate(key)
    firebase_admin.initialize_app(cred)
  firestore_client = firestore.client()