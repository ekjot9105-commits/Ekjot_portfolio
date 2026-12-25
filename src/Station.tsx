import { useState, useRef, useEffect } from "react";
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
					wind.connect(filter).connect(gain).connect(ctx.destination);
					wind.start();
				}
				if (active) await ref.current.suspend();
				else await ref.current.resume();
				set(!active);
			}}
		>
			Wind {active ? "on" : "off"}
		</button>
	);
}
export function Guide({ intro, room }: { intro: boolean; room: number }) {
	const map = useRef<HTMLDialogElement>(null);
	return (
		<>
			<button
				type="button"
				className={intro ? "guide flying" : "guide"}
				aria-label="EKO station map"
				title="EKO · Station map"
				onClick={() => map.current?.showModal()}
			>
				<svg width="52" height="48" viewBox="0 0 60 54" aria-hidden="true">
					<path
						stroke="#dca363"
						strokeWidth="3"
						d="M30 15V6M14 31L6 39M46 31L54 39"
					/>
					<circle cx="30" cy="5" r="3" fill="#ffd88c" />
					<rect x="6" y="20" width="48" height="15" rx="6" fill="#e37337" />
					<rect x="13" y="11" width="34" height="33" rx="13" fill="#f4dfb4" />
					<rect x="15" y="16" width="30" height="20" rx="10" fill="#172a30" />
					<g className="lens">
						<circle cx="30" cy="26" r="8" fill="#38898e" />
						<circle cx="30" cy="26" r="5" fill="#aaffef" />
						<circle cx="32" cy="24" r="2" fill="white" />
					</g>
					<path fill="#ffb655" d="M24 45h12l-6 8z" />
				</svg>
			</button>
			<dialog className="archive" ref={map} aria-label="Station map">
				<div className="bar">
					<strong>EKO · Station 07</strong>
					<button type="button" onClick={() => map.current?.close()}>
						Close ×
					</button>
				</div>
				<h2>Choose a destination</h2>
				{chapters.map((n, i) => (
					<a
						className="stop"
						key={n}
						href={"#" + n.toLowerCase()}
						onClick={() => map.current?.close()}
						aria-current={room === i ? "page" : undefined}
					>
						0{i + 1}　{n}
						<span>{rooms[i]}</span>
					</a>
				))}
				<a
					className="stop"
					href="./Ekjot-Singh.pdf"
					target="_blank"
					rel="noreferrer"
				>
					Résumé ↗
				</a>
			</dialog>
		</>
	);
}
