import os
import re

# Prod and an empty value stay clear. Dev, QAT, and UAT keep a banner.
LABELS = {"dev": "DEV", "qat": "QAT", "uat": "UAT"}
COLORS = {"DEV": "#0c4a6e", "QAT": "#92400e", "UAT": "#5b21b6"}
BODY = re.compile(br"<body\b[^>]*>", re.IGNORECASE)


class EnvironmentBannerMiddleware:
  def __init__(self, get_response):
    self.get_response = get_response
    self.label = LABELS.get(os.environ.get("ENVIRONMENT", "").strip().lower())

  def __call__(self, request):
    response = self.get_response(request)
    if self.label is None or getattr(response, "streaming", False):
      return response
    if "text/html" not in response.get("Content-Type", ""):
      return response
    content = response.content
    if b'id="env-banner"' in content:
      return response
    match = BODY.search(content)
    if match is None:
      return response
    color = COLORS[self.label]
    banner = (
      f'<div id="env-banner" style="position:fixed;right:0;bottom:0;width:112px;height:112px;'
      f'overflow:hidden;pointer-events:none;z-index:2147483647">'
      f'<div style="position:absolute;bottom:16px;right:-36px;width:150px;transform:rotate(-45deg);'
      f"background:{color};color:#fff;text-align:center;font:700 12px/26px sans-serif;"
      f'letter-spacing:.14em">{self.label}</div></div>'
    ).encode("ascii")
    updated = content[: match.end()] + banner + content[match.end() :]
    response.content = updated
    # django 5.2 keeps the old content-length, so the browser drops the end of the page
    response["Content-Length"] = str(len(updated))
    return response
