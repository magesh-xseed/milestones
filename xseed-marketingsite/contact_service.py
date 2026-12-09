"""WSGI endpoints for the XSEED Contact page.

Serve /api/contact and its subpaths on the site's HTTPS origin with
contact_service:application. Preserve Host. Set REMOTE_ADDR from the trusted
proxy's client address and reject oversized bodies at the proxy.

Set CONTACT_DATABASE to a persistent, private SQLite path outside static
hosting. All WSGI workers must share the database. Expired WhatsApp references
are purged when a new reference is created. Schedule a daily purge of rows
older than ATTRIBUTION_WINDOW if traffic is intermittent.

Set CONTACT_LEAD_WEBHOOK and CONTACT_LEAD_TOKEN for the approved HTTPS lead
receiver. It must enqueue the lead durably before returning 2xx and deduplicate
by Idempotency-Key. Configure these approved destination IDs before release:
CONTACT_ROUTE_PARENT (Confiidence Singapore), CONTACT_ROUTE_SCHOOL (school
business Delhi), CONTACT_ROUTE_TRAINING, CONTACT_ROUTE_PARTNERSHIPS,
and CONTACT_ROUTE_HR.

Set CONTACT_RESPONSE_TIME only if an approved public response-time sentence
is available. Set CONTACT_PHONE to the approved international phone number, and set
CONTACT_WHATSAPP_INDIA and CONTACT_WHATSAPP_SINGAPORE to approved international
WhatsApp numbers using digits only. India defaults to the confirmed public value.
Set a strong CONTACT_ATTRIBUTION_TOKEN.
Configure the receiving inbox to extract the XS- reference from the inbound
message and fetch GET /api/contact/whatsapp/attribution?reference=<reference>
using that token as a Bearer credential. Copy source and entry to the lead.
A click alone creates a reference, and a message with the reference removed
cannot be matched. Verify both live inbox flows before enabling the actions.
"""
import hmac
import json
import os
import re
import sqlite3
import time
import uuid
from contextlib import closing
from urllib.error import URLError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROUTES = {
    "parent": "CONTACT_ROUTE_PARENT",
    "school": "CONTACT_ROUTE_SCHOOL",
    "course-learner": "CONTACT_ROUTE_TRAINING",
    "partner": "CONTACT_ROUTE_PARTNERSHIPS",
    "talent": "CONTACT_ROUTE_HR",
}
WHATSAPP = {"india": "91", "singapore": "65"}
FORM_ERROR = "We couldn’t send your message. Please try again or email us."
CONFIRMATION = "/index.html#contact-confirmation"
RATE_WINDOW = 600
ATTRIBUTION_WINDOW = 30 * 86400


class Reject(Exception):
    def __init__(self, status, message):
        self.status = status
        self.message = message


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def database():
    path = os.environ.get("CONTACT_DATABASE")
    if not path or not os.path.isabs(path):
        raise Reject("503 Service Unavailable", FORM_ERROR)
    db = sqlite3.connect(path)
    try:
        with db:
            db.execute("""CREATE TABLE IF NOT EXISTS rate_events
                          (client TEXT, channel TEXT, created INTEGER)""")
            db.execute("""CREATE TABLE IF NOT EXISTS whatsapp_attribution
                          (reference TEXT PRIMARY KEY, country TEXT, source TEXT,
                           entry TEXT, created INTEGER)""")
        return db
    except Exception:
        db.close()
        raise


def limit(db, client, channel, maximum, now):
    with db:
        # Acquire the write lock before counting so concurrent requests share one limit.
        db.execute("DELETE FROM rate_events WHERE created <= ?", (now - RATE_WINDOW,))
        count = db.execute(
            "SELECT count(*) FROM rate_events WHERE client = ? AND channel = ?",
            (client, channel),
        ).fetchone()[0]
        if count >= maximum:
            raise Reject("429 Too Many Requests", "Too many attempts. Please try again in a few minutes.")
        db.execute("INSERT INTO rate_events VALUES (?, ?, ?)", (client, channel, now))


def whatsapp_number(country):
    if (country not in WHATSAPP or not os.environ.get("CONTACT_ATTRIBUTION_TOKEN")
            or not os.path.isabs(os.environ.get("CONTACT_DATABASE", ""))):
        return ""
    default = "919560300571" if country == "india" else ""
    number = os.environ.get(f"CONTACT_WHATSAPP_{country.upper()}", default)
    prefix = WHATSAPP[country]
    length = 10 if country == "india" else 8
    return number if re.fullmatch(rf"{prefix}[0-9]{{{length}}}", number) else ""


def read_fields(env):
    try:
        length = int(env.get("CONTENT_LENGTH") or 0)
        if not 0 < length <= 45000:
            raise ValueError()
        if env.get("CONTENT_TYPE", "").split(";")[0] != "application/x-www-form-urlencoded":
            raise ValueError()
        fields = parse_qs(env["wsgi.input"].read(length).decode(), max_num_fields=16)
        if any(len(values) != 1 for values in fields.values()):
            raise ValueError()
    except (ValueError, UnicodeError):
        raise Reject("400 Bad Request", "Please check the form and try again.") from None
    return {key: values[0].strip() for key, values in fields.items()}


def attribution(fields):
    source = fields.get("source", "")
    if not re.fullmatch(r"/(?:[\w./%-]{0,250})#[a-z0-9-]{1,50}", source) or source.startswith("//"):
        source = "/index.html#contact"
    entry = fields.get("entry", "")[:500]
    try:
        parsed = urlsplit(entry)
        entry = (
            f"{parsed.scheme}://{parsed.netloc}{parsed.path}"
            if parsed.scheme in {"http", "https"} and parsed.hostname and not parsed.username else ""
        )
    except ValueError:
        entry = ""
    return {"source": source, "entry": entry}


def lead_data(fields):
    role = fields.get("role", "")
    if role not in ROUTES:
        raise Reject("422 Unprocessable Entity", "Select the option that best describes you.")
    for field, maximum, label in (
        ("name", 120, "name"), ("country", 100, "country"), ("message", 3000, "message")
    ):
        if not 0 < len(fields.get(field, "")) <= maximum:
            raise Reject("422 Unprocessable Entity", f"Enter your {label} using up to {maximum} characters.")
    reply = fields.get("reply", "")
    email = re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", reply)
    phone = re.fullmatch(r"\+?[0-9(). -]+", reply) and 7 <= len(re.sub(r"\D", "", reply)) <= 15
    if len(reply) > 254 or not (email or phone):
        raise Reject("422 Unprocessable Entity", "Enter a valid phone number or email address.")
    if fields.get("consent") != "yes":
        raise Reject("422 Unprocessable Entity", "Confirm that we may contact you about your enquiry.")
    submission_id = fields.get("submission_id", "")
    if not re.fullmatch(r"[0-9a-f-]{36}", submission_id):
        submission_id = str(uuid.uuid4())
    return {
        "id": submission_id,
        "channel": "form",
        "role": role,
        "name": fields["name"],
        "reply": reply,
        "country": fields["country"],
        "message": fields["message"],
        "consent": True,
        **attribution(fields),
    }


def deliver(lead):
    destination = os.environ.get(ROUTES[lead["role"]])
    url = os.environ.get("CONTACT_LEAD_WEBHOOK", "")
    token = os.environ.get("CONTACT_LEAD_TOKEN")
    if not destination or not url.startswith("https://") or not token:
        raise Reject("503 Service Unavailable", FORM_ERROR)
    request = Request(url, data=json.dumps({**lead, "destination": destination}).encode(), headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}",
        "Idempotency-Key": lead["id"],
    })
    try:
        with build_opener(NoRedirect).open(request, timeout=8) as response:
            if not 200 <= response.status < 300:
                raise Reject("503 Service Unavailable", FORM_ERROR)
    except (URLError, TimeoutError, ValueError):
        raise Reject("503 Service Unavailable", FORM_ERROR) from None


def handle(env):
    path = env["PATH_INFO"]
    method = env["REQUEST_METHOD"]
    if path == "/api/contact/options" and method == "GET":
        phone = os.environ.get("CONTACT_PHONE", "")
        if not re.fullmatch(r"\+[0-9(). -]{7,24}", phone):
            phone = ""
        numbers = {}
        for country, prefix in WHATSAPP.items():
            number = whatsapp_number(country)
            if number:
                local = number[len(prefix):]
                midpoint = len(local) // 2
                numbers[country] = f"+{prefix} {local[:midpoint]} {local[midpoint:]}"
        return {
            "whatsapp": list(numbers),
            "whatsappNumbers": numbers,
            "phone": phone,
            "responseTime": os.environ.get("CONTACT_RESPONSE_TIME", "").strip()[:160],
        }

    now = int(time.time())
    if path == "/api/contact/whatsapp/attribution" and method == "GET":
        token = os.environ.get("CONTACT_ATTRIBUTION_TOKEN", "")
        auth = env.get("HTTP_AUTHORIZATION", "").encode()
        if not token or not hmac.compare_digest(auth, f"Bearer {token}".encode()):
            raise Reject("401 Unauthorized", "Authentication required.")
        query = parse_qs(env.get("QUERY_STRING", ""), max_num_fields=8)
        reference = query.get("reference", [""])[0]
        with closing(database()) as db:
            row = db.execute(
                """SELECT country, source, entry FROM whatsapp_attribution
                   WHERE reference = ? AND created > ?""", (reference, now - ATTRIBUTION_WINDOW)
            ).fetchone()
        if not row:
            raise Reject("404 Not Found", "Reference unavailable.")
        return dict(zip(("country", "source", "entry"), row))

    if path not in {"/api/contact", "/api/contact/whatsapp"} or method != "POST":
        raise Reject("404 Not Found", "Page unavailable.")
    origin = env.get("HTTP_ORIGIN")
    if origin and urlsplit(origin).netloc != env.get("HTTP_HOST"):
        raise Reject("403 Forbidden", "Please submit from the XSEED Contact page.")

    fields = read_fields(env)
    with closing(database()) as db:
        limit(db, env.get("REMOTE_ADDR", ""), path, 8, now)
        if path == "/api/contact/whatsapp":
            country = fields.get("country")
            number = whatsapp_number(country)
            if not number:
                raise Reject("503 Service Unavailable", "Please use the form or email to reach us.")
            reference = f"XS-{uuid.uuid4().hex}"
            tracking = attribution(fields)
            with db:
                db.execute("DELETE FROM whatsapp_attribution WHERE created <= ?", (now - ATTRIBUTION_WINDOW,))
                db.execute("INSERT INTO whatsapp_attribution VALUES (?, ?, ?, ?, ?)", (
                    reference, country, tracking["source"], tracking["entry"], now
                ))
            message = f"Hello XSEED, I have an enquiry.\nRef: {reference}"
            return {"url": f"https://wa.me/{number}?{urlencode({'text': message})}"}

    if fields.get("website"):
        raise Reject("422 Unprocessable Entity", "Please check the form and try again.")
    deliver(lead_data(fields))
    return {"confirmation": CONFIRMATION}


def application(env, start_response):
    status = "200 OK"
    headers = [("Cache-Control", "no-store"), ("Content-Type", "application/json; charset=utf-8")]
    try:
        result = handle(env)
    except Reject as error:
        status, result = error.status, {"error": error.message}
    except (sqlite3.Error, ValueError):
        status, result = "503 Service Unavailable", {"error": FORM_ERROR}
    if "confirmation" in result and "application/json" not in env.get("HTTP_ACCEPT", ""):
        start_response("303 See Other", headers + [("Location", CONFIRMATION)])
        return [b""]
    start_response(status, headers)
    return [json.dumps(result).encode()]
