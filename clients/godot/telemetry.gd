extends Node
## Telemetry for Godot 4. Add it as an autoload named `Telemetry`, set URL and STAGE, and nothing else changes in the game.
## Nothing is stored or sent before `consent(true)`. With no network, or a server that is gone, the game never notices.
##   Telemetry.consent(true)
##   Telemetry.first("tutorial_done")
##   Telemetry.event("place_enter", { "place": "level_1" })
## Before get_tree().quit() from a menu: `await Telemetry.leave()`.

const URL: String = "https://my-game-telemetry.YOUR-NAME.workers.dev/e"
const STAGE: String = "demo"
const FILE: String = "user://telemetry.json"
const EVERY: float = 30.0
const QUEUE_MAX: int = 20
const BATCH_MAX: int = 100
## The longest that closing the window may wait for the last batch, seconds.
const LEAVE_WAIT: float = 1.0

var url: String = URL
var file: String = FILE
var _db: Dictionary = { "yes": null, "player": "", "done": {}, "queue": [] }
var _session: String = ""
var _at: int = 0
var _t0: int = 0
var _seq: int = 0
var _open: Array = []
var _http: HTTPRequest
var _busy: bool = false
var _wait_until: int = 0
var _input_at: int = 0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS   # a paused game still sends
	_session = _id()
	_at = int(Time.get_unix_time_from_system() * 1000.0)
	_t0 = Time.get_ticks_msec()
	_http = HTTPRequest.new()
	_http.timeout = 10.0
	add_child(_http)
	_load()
	var timer: Timer = Timer.new()
	timer.wait_time = EVERY
	timer.autostart = true
	timer.timeout.connect(_beat)
	add_child(timer)
	if not OS.has_feature("web"):
		get_tree().auto_accept_quit = false   # the window's X waits for `leave` below, at most LEAVE_WAIT
	if _db.yes == true:
		event("session_start", _machine())


func _input(_e: InputEvent) -> void:
	_input_at = Time.get_ticks_msec()


## The pulse: when a player vanishes without a goodbye, the last one says when, and `idle` says whether anyone was there.
func _beat() -> void:
	event("beat", { "idle": int((Time.get_ticks_msec() - _input_at) / 1000.0) })
	flush()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST and not OS.has_feature("web"):
		await leave()
		get_tree().quit()
	elif what == NOTIFICATION_APPLICATION_PAUSED or (what == NOTIFICATION_APPLICATION_FOCUS_OUT and OS.has_feature("web")):
		_pack()


## Whether the player was asked already. Ask once, before the first event, and keep a switch in the settings.
func asked() -> bool:
	return _db.yes != null


func consent(yes: bool) -> void:
	_db.yes = yes
	if yes:
		if _db.player == "":
			_db.player = _id()
		event("session_start", _machine())
	else:
		_db.queue = []
		_db.done = {}
		_open = []
	_save()


func event(n: String, p: Dictionary = {}) -> void:
	if _db.yes != true:
		return
	_open.append({ "n": n, "t": snappedf((Time.get_ticks_msec() - _t0) / 1000.0, 0.1), "p": p })
	if _open.size() >= BATCH_MAX:
		flush()


## A funnel step: only the first time this player ever takes it.
func first(step: String, p: Dictionary = {}) -> void:
	if _db.yes != true or _db.done.has(step):
		return
	_db.done[step] = 1
	var all: Dictionary = p.duplicate()
	all["step"] = step
	event("first", all)
	_save()


func flush() -> void:
	_pack()
	if _busy or _db.queue.is_empty() or Time.get_ticks_msec() < _wait_until:
		return
	_busy = true
	while not _db.queue.is_empty():
		var batch: Dictionary = _db.queue[0]
		if _http.request(url, ["Content-Type: text/plain"], HTTPClient.METHOD_POST, JSON.stringify(batch)) != OK:
			_wait_until = Time.get_ticks_msec() + 60000
			break
		var answer: Array = await _http.request_completed
		var code: int = answer[1]
		if answer[0] != HTTPRequest.RESULT_SUCCESS or code == 429 or code >= 500:
			_wait_until = Time.get_ticks_msec() + 60000   # kept, and tried again
			break
		if code != 200:   # refused for good: a mistake in the code, so it must be seen while testing
			push_warning("Telemetry: the server refused a batch, code %d" % code)
		_db.queue.erase(batch)
		_save()
	_busy = false


## The last batch. It is on disk before it is sent: what does not go out now goes out at the next start.
func leave() -> void:
	if _db.yes != true:
		return
	event("leave")
	_pack()
	flush()
	var until: int = Time.get_ticks_msec() + int(LEAVE_WAIT * 1000.0)
	while _busy and Time.get_ticks_msec() < until:
		await get_tree().process_frame


## "Delete my data": everything this player sent, here and on the server.
func forget() -> void:
	var player: String = _db.player
	consent(false)
	_db.player = ""
	_save()
	if player == "":
		return
	var h: HTTPRequest = HTTPRequest.new()
	add_child(h)
	h.request(url.trim_suffix("/e") + "/forget", ["Content-Type: text/plain"], HTTPClient.METHOD_POST, JSON.stringify({ "player": player }))
	await h.request_completed
	h.queue_free()


func _pack() -> void:
	if _open.is_empty() or _db.yes != true:
		return
	_db.queue.append({ "v": 1, "player": _db.player, "session": _session, "seq": _seq, "build": _build(), "stage": STAGE,
		"platform": OS.get_name().to_lower(), "at": _at, "events": _open })
	_seq += 1
	_open = []
	while _db.queue.size() > QUEUE_MAX:
		_db.queue.pop_front()
	_save()


func _build() -> String:
	var v: String = str(ProjectSettings.get_setting("application/config/version", ""))
	return v if v != "" else "unknown"


## What speed questions need, and nothing that names the player or the machine.
func _machine() -> Dictionary:
	return { "gpu": RenderingServer.get_video_adapter_name(), "cores": OS.get_processor_count(), "lang": OS.get_locale_language() }


func _id() -> String:
	return Crypto.new().generate_random_bytes(12).hex_encode()


func _load() -> void:
	if not FileAccess.file_exists(file):
		return
	var got: Variant = JSON.parse_string(FileAccess.get_file_as_string(file))
	if got is Dictionary:
		_db.merge(got, true)
		for b: Dictionary in _db.queue:   # JSON gives floats, the server wants whole numbers in these
			b.v = int(b.v)
			b.seq = int(b.seq)
			b.at = int(b.at)


func _save() -> void:
	var f: FileAccess = FileAccess.open(file, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(_db))
