const FINAL_ERRORS = ['already_started', 'room_not_found', 'room_full'];

export class MindConnection {
	state = $state(null);
	reconnecting = $state(false);
	fatal = $state(null);

	#roomId;
	#url;
	#ws = null;
	#attempt = 0;
	#stopped = false;

	constructor(roomId, realtimeUrl) {
		this.#roomId = roomId;
		this.#url = realtimeUrl;
		this.#connect();
	}

	async #connect() {
		if (this.#stopped) return;

		let ticket;
		try {
			const res = await fetch('/games/the-mind/' + this.#roomId + '/ticket', { method: 'POST' });
			if (!res.ok) throw new Error();
			ticket = (await res.json()).ticket;
		} catch {
			this.#retry();
			return;
		}

		const ws = new WebSocket(this.#url);
		this.#ws = ws;
		ws.onopen = () => {
			ws.send(JSON.stringify({ type: 'join', payload: { ticket: ticket, roomId: this.#roomId } }));
		};
		ws.onmessage = (e) => this.#handle(JSON.parse(e.data));
		ws.onclose = () => {
			if (this.#ws === ws) this.#retry();
		};
	}

	#handle(msg) {
		if (msg.type === 'state') {
			this.state = msg.payload;
			this.reconnecting = false;
			this.#attempt = 0;
		} else if (msg.type === 'error' && FINAL_ERRORS.includes(msg.payload.code)) {
			this.#stopped = true;
			this.fatal = 'Something went wrong, please try again later.';
		}
	}

	#retry() {
		if (this.#stopped) return;
		this.reconnecting = true;
		const delay = Math.min(10000, 1000 * 2 ** this.#attempt);
		this.#attempt += 1;
		setTimeout(() => this.#connect(), delay);
	}

	#send(type, payload = {}) {
		if (this.#ws && this.#ws.readyState === WebSocket.OPEN) {
			this.#ws.send(JSON.stringify({ type: type, payload: payload }));
		}
	}

	start() {
		this.#send('start');
	}

	play() {
		this.#send('play');
	}

	destroy() {
		this.#stopped = true;
		if (this.#ws) this.#ws.close();
	}
}
