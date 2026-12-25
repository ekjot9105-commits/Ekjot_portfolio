import { useState, useRef, useEffect } from "react";
import { sound } from "./telemetry";
import { email, chapters, rooms } from "./content";
export function Inquiry() {
	const [service, choose] = useState(0),
		[feedback, status] = useState("Copy email");
	const [name, example, deliverable] = [
		[
			"Website",
			"station",
			"A responsive site with a custom visual identity and mobile navigation.",
		],
		[
			"Dashboard",
			"drishti",
			"An event dashboard with filters, review tools and exportable reports.",
		],
		[
			"AI search",
			"lecture",
			"A search prototype that links answers back to your content.",
		],
	][service];
	return (
		<>
			<div className="tabs">
				{["Website", "Dashboard", "AI search"].map((n, i) => (
					<button
						type="button"
						key={n}
						aria-pressed={service === i}
						onClick={() => choose(i)}
					>
						{n}
					</button>
				))}
			</div>
			<p>
				{deliverable}{" "}
				<a className="source" href={"#projects/" + example}>
					See example ↗
				</a>
			</p>
			<a
				className="primary"
				href={
					"mailto:" +
					email +
					"?subject=" +
					encodeURIComponent(name + " inquiry") +
					"&body=" +
					encodeURIComponent(
						"Hi Ekjot,\n\nWhat I need built:\nWho will use it:\nTimeline:\nBudget range:",
					)
				}
			>
				{email} ↗
			</a>{" "}
			<button
				className="source"
				type="button"
				aria-live="polite"
				onClick={async () => {
					try {
						await navigator.clipboard.writeText(email);
						status("Copied");
					} catch {
						status("Select the address to copy");
					}
				}}
			>
				{feedback}
			</button>
		</>
	);
}
export function Ambience() {
	const timer = useRef(0);
	const ref = useRef<AudioContext | null>(null);
	const [active, set] = useState(false);
	useEffect(() => {
		function pause() {
			if (document.hidden) {
				void ref.current?.suspend();
				set(false);
			}
		}
		document.addEventListener("visibilitychange", pause);
		return () => {
			document.removeEventListener("visibilitychange", pause);
			clearInterval(timer.current);
			void ref.current?.close();
		};
	}, []);
	if (!window.AudioContext) return null;
	return (
		<button
			type="button"
			aria-pressed={active}
			onClick={async () => {
				if (!ref.current) {
					const ctx = new AudioContext();
					ref.current = ctx;
					const buffer = ctx.createBuffer(
						1,
						ctx.sampleRate * 5,
						ctx.sampleRate,
					);
					const data = buffer.getChannelData(0);
					for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
					const wind = ctx.createBufferSource(),
						filter = ctx.createBiquadFilter(),
						gain = ctx.createGain(),
						gust = ctx.createOscillator(),
						depth = ctx.createGain();
					filter.frequency.value = 510;
					gain.gain.value = 0.14;
					gust.frequency.value = 0.085;
					depth.gain.value = 220;
					gust.connect(depth).connect(filter.frequency);
					gust.start();
					wind.buffer = buffer;
					wind.loop = true;
					const stereo = ctx.createStereoPanner();
					wind
						.connect(filter)
						.connect(gain)
						.connect(stereo)
						.connect(ctx.destination);
					const radio = ctx.createBufferSource(),
						band = ctx.createBiquadFilter(),
						level = ctx.createGain();
					radio.buffer = buffer;
					radio.loop = true;
					band.type = "bandpass";
					band.frequency.value = 1950;
					band.Q.value = 3;
					level.gain.value = 0;
					radio.connect(band).connect(level).connect(stereo);
					radio.start();
					let last = sound.signal;
					timer.current = window.setInterval(() => {
						if (ctx.state !== "running") return;
						const now = ctx.currentTime;
						stereo.pan.setTargetAtTime(sound.pan, now, 0.1);
						filter.frequency.setTargetAtTime(
							230 + sound.power * 590,
							now,
							0.22,
						);
						gain.gain.setTargetAtTime(0.09 + sound.power * 0.23, now, 0.2);
						if (last !== sound.signal) {
							last = sound.signal;
							level.gain.setValueAtTime(0.14, now);
							level.gain.setTargetAtTime(0, now + 0.16, 0.08);
						}
					}, 100);

					wind.start();
				}
				if (active) await ref.current.suspend();
				else await ref.current.resume();
				set(!active);
			}}
		>
			Audio {active ? "on" : "off"}
		</button>
	);
}
export function Log({ room, fly }: { room: number; fly: (i: number) => void }) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [visited, set] = useState<number>(() => {
		try {
			return Number(sessionStorage.getItem("beyond-log")) || 0;
		} catch {
			return 0;
		}
	});
	useEffect(() => {
		const next = visited | (1 << (room + 1));
		if (next !== visited) {
			set(next);
			try {
				sessionStorage.setItem("beyond-log", String(next));
			} catch {
				/* Private browsing */
			}
		}
	}, [room, visited]);
	const names = ["Origin", ...rooms];
	const count = names.filter((_, i) => visited & (1 << i)).length;
	return (
		<>
			<button
				type="button"
				aria-label="EKO flight log"
				className="log"
				onClick={() => dialog.current?.showModal()}
			>
				◉ EKO {count}/7
			</button>
			<dialog className="archive" ref={dialog} aria-label="Flight log">
				<div className="bar">
					EKO　/　NAVIGATION
					<button type="button" onClick={() => dialog.current?.close()}>
						Close ×
					</button>
				</div>
				<h2>{count === 7 ? "Expedition complete" : "Flight log"}</h2>
				<p>
					Choose an orbit. Move the pointer during flight to steer the ship.
					Press Escape to skip.
				</p>
				{names.map((n, i) => (
					<button
						className="logrow"
						key={n}
						type="button"
						onClick={() => {
							dialog.current?.close();
							if (i !== room + 1) fly(i - 1);
						}}
					>
						<span>
							{visited & (1 << i) ? "●" : "○"}　{n}
						</span>
						{i ? chapters[i - 1] : "Home"}
					</button>
				))}
			</dialog>
		</>
	);
}
