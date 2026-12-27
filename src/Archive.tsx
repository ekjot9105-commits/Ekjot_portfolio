import { useRef, useState } from "react";
import originShot from "./gallery/origin.jpg";
import transitShot from "./gallery/transit.jpg";
import mobile from "./gallery/phone.jpg";
import { projects, github, email } from "./content";
import "./archive.css";

function Tripwire() {
	const [frame, set] = useState(62);
	const [overlay, toggle] = useState(true);
	const x = 45 + frame * 3.8;
	return (
		<>
			<small>Synthetic track · No live detection</small>
			<h2>Review a crossing</h2>
			<svg
				viewBox="0 0 470 170"
				role="img"
				aria-label="Overhead vehicle track through a checkpoint"
			>
				<rect width="470" height="170" fill="#152f31" />
				{[18, 152].map((y) => (
					<path key={y} d={`M0 ${y}h470`} stroke="#86afa1" strokeWidth="2" />
				))}
				<path d="M0 85h470" stroke="#93aba3" strokeDasharray="19 12" />
				<g transform={`translate(${x} 111)`}>
					<rect x="-25" y="-12" width="50" height="24" rx="7" fill="#d5e4dc" />
					<path d="M-17 -10H15L19 0L15 10H-17Z" fill="#273d42" />
					<rect x="-9" y="-9" width="18" height="18" fill="#aec8c9" />
					{overlay && (
						<rect
							x="-31"
							y="-18"
							width="62"
							height="36"
							fill="none"
							stroke="#ffcf70"
							strokeWidth="2"
						/>
					)}
				</g>
				{overlay && (
					<g stroke="#ffcf70">
						<path d="M235 0v170" />
						<path d={`M45 111H${x}`} strokeDasharray="3 4" />
						<circle cx={x} cy="111" r="3" fill="#ffcf70" />
					</g>
				)}
				<text x="14" y="47" fill="#ffdfac" fontFamily="monospace">
					GATE 07 / {frame >= 50 ? "CROSSING FLAGGED" : "APPROACH"}
				</text>
			</svg>
			<label>
				Frame {frame} of 100
				<input
					type="range"
					min="0"
					max="100"
					value={frame}
					onChange={(e) => set(+e.target.value)}
				/>
			</label>
			<label>
				<input
					type="checkbox"
					checked={overlay}
					onChange={() => toggle(!overlay)}
				/>{" "}
				Show tracking overlay
			</label>
			<p>
				Drag through frame 50. The vehicle’s centre passes the line once. An
				operator can review the frames on either side before acting.
			</p>
		</>
	);
}
function Retrieval() {
	const [index, set] = useState(0);
	const hits = [
		["04", "10:32", "A paragraph tag and its attribute"],
		["04", "14:00", "An HTML file extension"],
		["01", "06:10", "The index.html filename"],
	];
	return (
		<>
			<small>Saved run · Excerpts paraphrased</small>
			<h2>What is an HTML tag?</h2>
			<p>
				The assistant recommended video 4 at 00:40. Compare that answer with
				three of the five passages it retrieved.
			</p>
			<div className="choices">
				{hits.map(([id, time], i) => (
					<button
						key={time}
						type="button"
						aria-pressed={index === i}
						onClick={() => set(i)}
					>
						V{id} · {time}
					</button>
				))}
			</div>
			<blockquote aria-live="polite">{hits[index][2]}</blockquote>
			<p>
				Video 4 at 10:32 has the strongest example here. None of the five
				passages supports 00:40. My next improvement would be to link directly
				to retrieved timestamps.
			</p>
		</>
	);
}
function Comparison() {
	const [notice, set] = useState(true);
	const [changes, toggle] = useState(true);
	const terms = notice
		? ["Give ", "30 days", "14 days", " of written notice to cancel."]
		: ["Pay invoices within ", "15 days", "45 days", " of receipt."];
	return (
		<>
			<small>Synthetic agreements · Illustrative comparison</small>
			<h2>What changed in the draft?</h2>
			<div className="choices">
				{["Cancellation", "Payment"].map((n, i) => (
					<button
						key={n}
						type="button"
						aria-pressed={notice === (i === 0)}
						onClick={() => set(i === 0)}
					>
						{n}
					</button>
				))}
			</div>
			{[1, 2].map((i) => (
				<blockquote key={i}>
					<small>Draft {i}</small>
					<br />
					{terms[0]}
					{changes ? <mark>{terms[i]}</mark> : terms[i]}
					{terms[3]}
				</blockquote>
			))}
			<label>
				<input
					type="checkbox"
					checked={changes}
					onChange={() => toggle(!changes)}
				/>{" "}
				Highlight differences
			</label>
			<p>
				Showing both clauses keeps the surrounding conditions visible while the
				reader checks the changed deadline.
			</p>
		</>
	);
}
function Studio() {
	const [i, set] = useState(0);
	const shots = [originShot, transitShot, mobile];
	const notes = [
		"Earth frames the spacecraft. Visitors can launch the journey or open the project index directly.",
		"The camera pulls back to track the ship between orbits. Each destination stays in the same 3D scene.",
		"On a narrow screen the project moves below the station. The details scroll independently.",
	];
	return (
		<>
			<small>Design study · Browser captures</small>
			<h2>One journey, two ways in</h2>
			<div className="choices">
				{["Origin", "Transit", "Phone"].map((n, j) => (
					<button
						type="button"
						key={n}
						aria-pressed={j === i}
						onClick={() => set(j)}
					>
						{n}
					</button>
				))}
			</div>
			<img src={shots[i]} alt={notes[i]} />
			<p>{notes[i]}</p>
		</>
	);
}
const exhibits = [Tripwire, Retrieval, Comparison, Studio];
export function Archive({ project }: { project: number }) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [opened, set] = useState(false);
	const Exhibit = exhibits[project],
		p = projects[project];
	return (
		<>
			<button
				type="button"
				aria-haspopup="dialog"
				className="exhibit"
				onClick={() => {
					set(true);
					dialog.current?.showModal();
				}}
			>
				{
					[
						"Scrub the incident timeline",
						"Inspect a saved answer",
						"Compare sample clauses",
						"Explore the design",
					][project]
				}
				　↗
			</button>
			<dialog
				ref={dialog}
				className="archive"
				aria-label={p.name + " showcase"}
				onClose={() => set(false)}
			>
				<div className="bar">
					<strong>{p.name}</strong>
					<button type="button" onClick={() => dialog.current?.close()}>
						Close ×
					</button>
				</div>
				{opened && <Exhibit />}
				<section className="pipeline">
					<h3>System design</h3>
					<ol>
						{p.flow.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
					<p>{p.result}</p>
					<a
						href={github + "/" + p.repo + "/blob/" + p.implementation}
						target="_blank"
						rel="noreferrer"
					>
						{p.sourceLabel} &middot; View implementation &#8599;
					</a>
				</section>
				<div className="choices">
					<a href={github + "/" + p.repo}>Source code ↗</a>
					<a
						href={
							"mailto:" +
							email +
							"?subject=" +
							encodeURIComponent("Project inquiry — " + p.name)
						}
					>
						Discuss a similar project ↗
					</a>
				</div>
			</dialog>
		</>
	);
}
