import { useState, useRef, useEffect } from "react";
import { sound } from "./telemetry";
import { email, chapters, rooms } from "./content";
const services = [
	[
		"Website",
		"station",
		"A responsive website with a custom visual identity and mobile navigation.",
	],
	[
		"Dashboard",
		"drishti",
		"A dashboard for reviewing events, filtering records and exporting reports.",
	],
	[
		"AI search",
		"lecture",
		"A search prototype that connects answers to the source material.",
	],
	[
		"ML internship",
		"drishti",
		"I am looking for a machine learning internship in computer vision or document search.",
	],
] as const;

export function Inquiry() {
	const [service, choose] = useState(0);
	const [name, example, description] = services[service];
	const internship = name === "ML internship";
	const subject = internship
		? "Machine learning internship"
		: name + " inquiry";
	const brief = internship
		? "Company and team:\nRole and responsibilities:\nLocation and dates:\nNext steps:"
		: "What I need built:\nWho will use it:\nTimeline:\nBudget range:";
	return (
		<div className="inquiry">
			<fieldset className="tabs" aria-label="Inquiry type">
				{services.map(([option], i) => (
					<button
						type="button"
						key={option}
						aria-pressed={service === i}
						onClick={() => choose(i)}
					>
						{option}
					</button>
				))}
			</fieldset>
			<p aria-live="polite">
				{description}{" "}
				<a
					className="source"
					href={internship ? "#experience" : "#projects/" + example}
				>
					{internship ? "See experience" : "See example"} &rarr;
				</a>
			</p>
			<a
				className="primary"
				href={
					"mailto:" +
					email +
					"?subject=" +
					encodeURIComponent(subject) +
					"&body=" +
					encodeURIComponent("Hi Ekjot,\n\n" + brief)
				}
			>
				{internship ? "Send role details" : "Start a project brief"} &rarr;
			</a>
		</div>
	);
}

export function EmailContact() {
	const [message, setMessage] = useState("Copy email");
	const address = useRef<HTMLAnchorElement>(null);
	async function copy() {
		try {
			await navigator.clipboard.writeText(email);
			setMessage("Copied");
		} catch {
			const selection = window.getSelection();
			if (address.current && selection)
				selection.selectAllChildren(address.current);
			setMessage("Copy manually");
		}
	}
	return (
		<div className="address">
			<a href={"mailto:" + email} ref={address}>
				{email}
			</a>
			<button
				type="button"
				className="source"
				aria-live="polite"
				onClick={copy}
			>
				{message}
			</button>
		</div>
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
					depth.gain.value = 72;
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
					// Cabin resonance stays centered while exhaust moves across the stereo field.
					const motor = ctx.createOscillator(),
						rumble = ctx.createGain();
					motor.frequency.value = 54;
					rumble.gain.value = 0;
					motor.connect(rumble).connect(ctx.destination);
					motor.start();
					const exhaust = ctx.createBufferSource(),
						nozzle = ctx.createBiquadFilter(),
						burn = ctx.createGain();
					exhaust.buffer = buffer;
					exhaust.loop = true;
					nozzle.type = "bandpass";
					nozzle.Q.value = 1.7;
					burn.gain.value = 0;
					exhaust.connect(nozzle).connect(burn).connect(stereo);
					exhaust.start(0, 2.7);
					let last = sound.signal;
					timer.current = window.setInterval(() => {
						if (ctx.state !== "running") return;
						const now = ctx.currentTime;
						const power = sound.power;
						motor.frequency.setTargetAtTime(49 + power * 34, now, 0.24);
						rumble.gain.setTargetAtTime(0.018 + power * 0.036, now, 0.19);
						nozzle.frequency.setTargetAtTime(320 + power * 1140, now, 0.14);
						burn.gain.setTargetAtTime(power * power * 0.18, now, 0.13);
						stereo.pan.setTargetAtTime(sound.pan * 0.52, now, 0.23);
						filter.frequency.setTargetAtTime(
							230 + sound.power * 590,
							now,
							0.22,
						);
						gain.gain.setTargetAtTime(0.078 + sound.power * 0.13, now, 0.2);
						if (last !== sound.signal) {
							last = sound.signal;
							band.frequency.setTargetAtTime(1420 + last * 148, now, 0.04);
							level.gain.setTargetAtTime(0.085, now, 0.018);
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
				◉ Map {count}/7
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
					Select a planet to fly there. Move the pointer to steer. Press Escape
					to skip.
				</p>
				<nav className="orrery" aria-label="Orbit map">
					<div className="orbitPlane">
						{names.map((name, i) => {
							const angle = [3.4, 0.64, 4.7, 2.53, 5.66, 1.31, 3.62][i];
							const radius = 12 + i * 5.9;
							return (
								<div
									key={name}
									className="orbitTrack"
									style={{ width: radius * 2 + "%" }}
								>
									<button
										type="button"
										aria-label={"Set course for " + name}
										aria-current={room + 1 === i ? "location" : undefined}
										style={{
											left: 50 + 50 * Math.cos(angle) + "%",
											top: 50 + 50 * Math.sin(angle) + "%",
										}}
										onClick={() => {
											dialog.current?.close();
											if (i !== room + 1) fly(i - 1);
										}}
									>
										<i
											style={{
												backgroundColor: [
													"#42a6ff",
													"#efd7a8",
													"#fa764d",
													"#ffbb49",
													"#75e6fa",
													"#ae8aff",
													"#ffa189",
												][i],
											}}
										/>
										{name}
									</button>
								</div>
							);
						})}
					</div>
				</nav>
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
