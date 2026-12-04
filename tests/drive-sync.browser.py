"""Browser acceptance test. Only synthetic records and an intercepted Drive API are used."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass


class Drive:
    def __init__(self):
        self.items = {}
        self.sequence = 0
        self.fail_sync = False
        self.delayed_id = None
        self.delayed_lists = 0
        self.conflicts = 0
        self.expire = False
        self.account = "test-account"

    def new_id(self):
        self.sequence += 1
        return f"file-{self.sequence:03}"

    def respond(self, route):
        url = urlparse(route.request.url)
        query = parse_qs(url.query)
        method = route.request.method

        def respond(body, status=200):
            route.fulfill(json=body, status=status)

        if self.expire and url.path.endswith("/about"):
            return respond({"error": {"message": "Token de prueba caducado"}}, 401)
        if url.path.endswith("/about"):
            return respond({"user": {"permissionId": self.account}})
        if url.path.endswith("/generateIds"):
            return respond({"ids": [self.new_id()]})
        if url.path.startswith("/upload/"):
            lines = route.request.post_data.split("\r\n")
            metadata, payload = lines[3], lines[7]
            meta, value = json.loads(metadata), json.loads(payload)
            is_sync = value.get("format") == "mn-sync-v3"
            file_id = meta.get("id") or self.new_id()
            if file_id in self.items:
                self.conflicts += 1
                return respond({"error": {"message": "Already exists"}}, 409)
            self.items[file_id] = ({"id": file_id, **meta}, value)
            if is_sync and self.fail_sync:
                self.fail_sync = False
                self.delayed_id = file_id
                self.delayed_lists = 2
                route.abort()
                return
            return respond({"id": file_id, "name": meta["name"]})
        if url.path.endswith("/files") and method == "POST":
            file_id = self.new_id()
            self.items[file_id] = ({"id": file_id, **route.request.post_data_json}, None)
            return respond({"id": file_id})
        if url.path.endswith("/files"):
            sync = "appProperties" in query.get("q", [""])[0]
            if sync:
                files = [meta for meta, _ in self.items.values()
                         if meta.get("appProperties", {}).get("mnSync") == "3" and
                         (not self.delayed_lists or meta["id"] != self.delayed_id)]
                self.delayed_lists = max(self.delayed_lists - 1, 0)
                # Exercise pagination from the second revision onward.
                offset = int(query.get("pageToken", ["0"])[0])
                size = 2
                body = {"files": files[offset:offset + size]}
                if offset + size < len(files):
                    body["nextPageToken"] = str(offset + size)
                return respond(body)
            return respond({"files": [meta for meta, _ in self.items.values()
                                      if meta.get("mimeType") == "application/vnd.google-apps.folder"]})
        file_id = url.path.rsplit("/", 1)[-1]
        if file_id not in self.items:
            return respond({"error": {"message": "Missing test file"}}, 404)
        meta, value = self.items[file_id]
        return respond(value if "alt" in query else meta)


PREFIX = "mijn_nederlands_"
CORE = PREFIX + "v1"
CONFIG = "drive_backup_client_id"
SYNC_STATE = "mn_sync_settings_v3"
CLIENT_ID = "test.apps.googleusercontent.com"


def seed(page, data):
    page.evaluate("(data) => Object.entries(data).forEach(([k,v]) => localStorage.setItem(k,v))",
                  {key: value if isinstance(value, str) else json.dumps(value) for key, value in data.items()})


def snapshot(page, key=CORE):
    return json.loads(page.evaluate("(key) => localStorage.getItem(key)", key))


def open_app(context, url):
    page = context.new_page()
    page.on("dialog", lambda dialog: dialog.accept())
    page.goto(url)
    return page


def connect(page):
    page.evaluate("window.switchTab('ajustes')")
    page.locator("#driveConnect").click()
    expect(page.locator("#driveConnect")).to_have_text("Reconectar Google Drive")
    expect(page.locator("#driveSync")).to_be_enabled()


def status(page):
    return page.locator("#mnSyncStatus")


def review(page):
    page.locator("#mnSyncReview").click()


def apply(page):
    button = page.locator("#mnSyncApply")
    expect(button).to_be_enabled()
    button.click()


def entry(id, minutes):
    return {"id": id, "minutes": minutes, "date": "2026-12-04",
            "created": "2026-12-04T10:00:00Z", "kind": "Clase Live", "topic": "General",
            "confidence": 3, "newPhrases": 0, "liveFeedback": id + " feedback"}


def exercise(browser, url):
    drive = Drive()

    def device(**options):
        context = browser.new_context(**options)
        context.route("https://www.googleapis.com/**", drive.respond)
        context.route("https://accounts.google.com/gsi/client", lambda route: route.fulfill(
            content_type="application/javascript",
            body="""window.google={accounts:{oauth2:{initTokenClient(o){
              return {requestAccessToken(){o.callback({access_token:'test',expires_in:3600})}}
            }}}};"""))
        return context

    desktop = device()
    phone = device(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    a, b = open_app(desktop, url), open_app(phone, url)
    original = json.loads(a.evaluate("window.mijnSyncInitialCore()"))
    one = {**original, "entries": [entry("shared", 7), entry("desktop", 30)],
           "liveReschedules": {"2026-12-04": "2026-12-05"}}
    two = {**original, "entries": [entry("shared", 7), entry("phone", 20)],
           "scheduleOverrides": {"2026-12-05": {"time": "10:00", "liveTime": "14:00"}}}
    seed(a, {CONFIG: CLIENT_ID, CORE: one, PREFIX + "global_feedback_v1": "primero",
             PREFIX + "dictionary_notes_v1": {"a": {"meaning": "one"}}})
    seed(b, {CONFIG: CLIENT_ID, CORE: two, PREFIX + "global_feedback_v1": "segundo",
             PREFIX + "phrase_inbox_v1": {"groups": [], "phrases": [{"id": "p", "text": "hola"}], "archives": []},
             PREFIX + "imported_islands_v1": [{"id": "custom-abcdefgh", "name": "KPN", "phrases": ["goed"]}],
             PREFIX + "future_v1": '"literal"'})
    for page in [a, b]:
        page.reload()
        page.evaluate("navigator.serviceWorker.ready")
        connect(page)

    review(a)
    expect(status(a)).to_contain_text("37 min")
    assert not any(meta.get("appProperties") for meta, _ in drive.items.values())
    drive.fail_sync = True
    apply(a)
    expect(status(a)).to_contain_text("Sincronización detenida")
    assert snapshot(a) == one
    review(a)
    apply(a)
    expect(status(a)).to_contain_text("al día")
    assert drive.conflicts == 1, "retry must reuse Drive's preallocated ID"
    review(b)
    expect(status(b)).to_contain_text("57 min")
    expect(b.locator("#mnSyncApply")).to_be_disabled()
    b.locator("#mnSyncConflicts details summary").click()
    b.locator("#mnSyncConflicts select").select_option("local")
    with b.expect_navigation():
        apply(b)
    merged = snapshot(b)
    assert {record["id"] for record in merged["entries"]} == {"shared", "desktop", "phone"}
    assert sum(record["minutes"] for record in merged["entries"]) == 57
    assert {record["liveFeedback"] for record in merged["entries"]} == {
        "shared feedback", "desktop feedback", "phone feedback"}
    assert merged["liveReschedules"] == one["liveReschedules"]
    assert merged["scheduleOverrides"] == two["scheduleOverrides"]
    assert snapshot(b, PREFIX + "dictionary_notes_v1")["a"]["meaning"] == "one"
    assert snapshot(b, PREFIX + "imported_islands_v1")[0]["name"] == "KPN"
    assert snapshot(b, PREFIX + "phrase_inbox_v1")["phrases"][0]["id"] == "p"
    assert b.evaluate("localStorage.getItem('mijn_nederlands_future_v1')") == '"literal"'
    review(a)
    with a.expect_navigation():
        apply(a)
    assert snapshot(a) == snapshot(b)
    assert a.evaluate("localStorage.getItem('mijn_nederlands_global_feedback_v1')") == "segundo"
    print("PASS initial merge, conflict resolution, immutable retry, records and calendar")

    # Reload both devices offline. Add an actual Live class in the app on each device.
    for context, page in [(desktop, a), (phone, b)]:
        context.set_offline(True)
        page.reload()
        assert page.evaluate("window.recordLiveClass(11).ok")
        assert len(snapshot(page)["entries"]) == 4
        context.set_offline(False)
    connect(a)
    expect(status(a)).to_contain_text("al día")
    connect(b)
    expect(status(b)).to_contain_text("79 min")
    with b.expect_navigation():
        apply(b)
    assert len(snapshot(b)["entries"]) == 5
    assert sum(record["minutes"] for record in snapshot(b)["entries"]) == 79
    print("PASS offline reload, concurrent changes and automatic review after reconnect")

    # A fresh browser must explicitly approve the recovery. A corrupted Drive payload must fail closed.
    fresh = device()
    c = open_app(fresh, url)
    seed(c, {CONFIG: CLIENT_ID})
    connect(c)
    head = snapshot(b, SYNC_STATE)["base"]
    meta, payload = drive.items[head]
    drive.items[head] = (meta, {**payload, "data": {}})
    review(c)
    expect(status(c)).to_contain_text("incompleta o fue modificada")
    assert c.evaluate("localStorage.getItem('mijn_nederlands_v1')") is None
    drive.items[head] = (meta, payload)
    review(c)
    expect(status(c)).to_contain_text("79 min")
    seed(c, {PREFIX + "future_v1": '"literal"'})
    apply(c)
    expect(status(c)).to_contain_text("cambiaron durante la revisión")
    assert c.evaluate("localStorage.getItem('mijn_nederlands_v1')") is None
    c.evaluate("(key) => localStorage.removeItem(key)", PREFIX + "future_v1")
    review(c)
    expect(status(c)).to_contain_text("79 min")
    with c.expect_navigation():
        apply(c)
    assert snapshot(c) == snapshot(b)
    print("PASS corrupt version rejected and fresh-device recovery confirmed")

    connect(c)
    drive.account = "other-test-account"
    c.reload()
    connect(c)
    expect(status(c)).to_contain_text("Volvé a conectar la cuenta")
    assert snapshot(c) == snapshot(b)
    c.reload()
    drive.expire = True
    c.evaluate("window.switchTab('ajustes')")
    c.locator("#driveConnect").click()
    expect(status(c)).to_contain_text("Token de prueba caducado")
    assert snapshot(c) == snapshot(b)
    print("PASS other account and expired OAuth preserve the local snapshot")


if __name__ == "__main__":
    directory = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=directory)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
            exercise(browser, f"http://127.0.0.1:{server.server_port}/")
            browser.close()
        server.shutdown()
