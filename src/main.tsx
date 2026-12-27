import { preload } from "react-dom";
import { mapUrls } from "./maps";
import { EmailContact, Log, Inquiry, Ambience } from "./Station";
import {
	Component,
	lazy,
	Suspense,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { useTrip, travel, settle } from "./navigation";
import {
	chapters,
	rooms,
	projects,
	pulls,
	skills,
	github,
	linkedin,
	email,
} from "./content";
import "./style.css";
import { Archive } from "./Archive";
const World = lazy(async () => {
	const probe = document.createElement("canvas").getContext("webgl2");
	if (!probe) throw Error("WebGL unavailable");
	probe.getExtension("WEBGL_lose_context")?.loseContext();
	const world = import("./World");
	for (const url of mapUrls)
		preload(url, { as: "image", crossOrigin: "anonymous" });
	return world;
});
class Guard extends Component<{ children: ReactNode; fail: () => void }> {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	componentDidCatch() {
		this.props.fail();
	}
	render() {
		return this.state.failed ? null : this.props.children;
	}
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const url = (i: number) => "#" + (chapters[i]?.toLowerCase() ?? "origin");
function Chapter({ room, project }: { room: number; project: number }) {
	const [skill, select] = useState(0);
	const p = projects[project];
	switch (room) {
		case 0:
			return (
				<>
					<h2>Jaipur Engineering College and Research Centre</h2>
					<p>
						I’m studying computer science in Jaipur, with a focus on machine
						learning and how people use software.
					</p>
					<p className="meta">
						B.Tech · Computer Science &amp; Engineering
						<br />
						Class of 2029 · CGPA 8.43 / 10
					</p>
					<details>
						<summary>Beyond the classroom</summary>
						<p>
							I’ve solved 480+ programming problems, mostly in Java. I also
							coordinate outreach for the Aashayein Blood Donation Club at
							JECRC.
						</p>
					</details>
				</>
			);
		case 1:
			return (
				<>
					<div className="tabs">
						{projects.map((item, i) => (
							<a
								key={item.slug}
								aria-current={i === project ? "page" : undefined}
								href={"#projects/" + item.slug}
							>
								{item.name}
							</a>
						))}
					</div>
					<h2>{p.title}</h2>
					<p>{p.summary}</p>
					<Archive project={project} />
					<div className="stack">{p.tools}</div>
					<details>
						<summary>How it works</summary>
						<h3>Problem</h3>
						<p>{p.problem}</p>
						<h3>Implementation</h3>
						<p>{p.detail}</p>
						<h3>Outcome</h3>
						<p>{p.result}</p>
						<h3>Limitations</h3>
						<p>{p.limit}</p>
					</details>
					<a className="source" href={github + "/" + p.repo}>
						View repository ↗
					</a>
				</>
			);
		case 2:
			return (
				<>
					<div className="tabs">
						{skills.map(([name], i) => (
							<button
								type="button"
								key={name}
								aria-pressed={skill === i}
								onClick={() => select(i)}
							>
								{name}
							</button>
						))}
					</div>
					<p>{skills[skill][1]}</p>
					<a className="source" href={"#projects/" + skills[skill][2]}>
						See this in a project →
					</a>
					<h2>Freelance services</h2>
					<p>
						I design responsive websites, build dashboards and integrate
						document search into web apps.
					</p>
				</>
			);
		case 3:
			return (
				<>
					<h2>Vicharanashala Lab · IIT Ropar</h2>
					<p>
						<strong>Four merged contributions</strong> during my open-source
						internship. I mapped 29 concepts to assessment modes and fixed how
						the platform handles corrupt PDFs.
					</p>
					{pulls.map(([id, name, detail]) => (
						<details key={id}>
							<summary>
								#{id}　{name}
							</summary>
							<p>{detail}</p>
							<a
								className="source"
								href={"https://github.com/vicharanashala/fln/pull/" + id}
							>
								Review merged change ↗
							</a>
						</details>
					))}
				</>
			);
		case 4:
			return (
				<>
					<h2>Machine Learning Specialization</h2>
					<p>
						Andrew Ng · DeepLearning.AI
						<br />
						Coursera
					</p>
					<p>
						My coursework covered supervised learning, neural networks,
						clustering and recommender systems.
					</p>
					<a className="source" href="#projects/lecture">
						Explore my work with embeddings →
					</a>
				</>
			);
		case 5:
			return (
				<>
					<h2>Let’s build something together.</h2>
					<EmailContact />
					<Inquiry />
				</>
			);
	}
}
const resume = "./Ekjot-Singh.pdf?v=0310e92a";
function Overview() {
	return (
		<main className="overview">
			<article>
				<div className="quicklinks">
					<a href="#origin">&larr; BEYOND</a>
					<button type="button" onClick={() => window.print()}>
						Print
					</button>
					<a href={resume} target="_blank" rel="noreferrer">
						R&eacute;sum&eacute; &#8599;
					</a>
				</div>
				<h1>
					Ekjot Singh<span>.</span>
				</h1>
				<p>
					Computer science student seeking a machine learning internship.
					Available for freelance web projects.
				</p>
				<div className="quicklinks">
					<a href={"mailto:" + email}>{email}</a>
					<a href={github}>GitHub &#8599;</a>
					<a href={linkedin}>LinkedIn &#8599;</a>
				</div>
				<h2>Experience</h2>
				<strong>
					Open Source Contribution Intern &middot; Vicharanashala Lab, IIT Ropar
				</strong>
				<p>
					Four merged contributions to a literacy and numeracy assessment
					platform.
				</p>
				<div className="quicklinks">
					{pulls.map(([id, name]) => (
						<a
							key={id}
							href={"https://github.com/vicharanashala/fln/pull/" + id}
						>
							#{id} {name} &#8599;
						</a>
					))}
				</div>
				<h2>Selected projects</h2>
				{projects.map((p) => (
					<section key={p.slug}>
						<strong>
							{p.name} &middot; {p.title}
						</strong>
						<p>{p.result}</p>
						<div className="stack">{p.tools}</div>
						<div className="quicklinks">
							<a href={"#projects/" + p.slug}>Case study &rarr;</a>
							<a href={github + "/" + p.repo}>Source &#8599;</a>
						</div>
					</section>
				))}
				<h2>Education &amp; credentials</h2>
				<p>
					B.Tech in Computer Science &amp; Engineering &middot; Jaipur
					Engineering College and Research Centre &middot; Expected 2029
					&middot; CGPA 8.43/10
				</p>
				<p>
					Machine Learning Specialization &middot; DeepLearning.AI, Coursera
				</p>
			</article>
		</main>
	);
}
function Portfolio() {
	const overview = useTrip(() => location.hash === "#overview");
	return overview ? <Overview /> : <App />;
}
// Recheck on disclosure changes as well as scrolling. A short chapter can
// become scrollable when a visitor opens a case study or contribution.
function watchChapter(panel: HTMLElement | null) {
	if (!panel) return;
	const update = () =>
		panel.toggleAttribute(
			"data-more",
			panel.scrollHeight - panel.clientHeight - panel.scrollTop > 2,
		);
	const observer = new ResizeObserver(update);
	observer.observe(panel);
	for (const child of panel.children) observer.observe(child);
	panel.addEventListener("scroll", update, { passive: true });
	return () => {
		observer.disconnect();
		panel.removeEventListener("scroll", update);
	};
}

// The opening is a camera move, never a loading gate. A deep link, reduced
// motion or the first interaction takes priority over the cinematic.
function useOpening(ready: boolean, enabled: boolean) {
	const [start, setStart] = useState<number | null>(null);
	const [initialHome] = useState(enabled);
	useEffect(() => {
		if (!initialHome || !ready || !enabled) return;
		try {
			if (sessionStorage.getItem("beyond-opening")) return;
			sessionStorage.setItem("beyond-opening", "seen");
		} catch {
			// With storage blocked, avoid replaying the shot on every navigation.
			return;
		}
		setStart(performance.now());
		const finish = () => setStart(null);
		const timeout = window.setTimeout(finish, 2800);
		const events = ["keydown", "pointerdown", "wheel", "hashchange"] as const;
		for (const event of events)
			window.addEventListener(event, finish, { passive: true });
		return () => {
			window.clearTimeout(timeout);
			for (const event of events) window.removeEventListener(event, finish);
			finish();
		};
	}, [initialHome, ready, enabled]);
	return enabled ? start : null;
}

function App() {
	const [mode, change] = useState<"orbit" | "cockpit">("orbit");
	useEffect(() => {
		const reset = () => {
			change("orbit");
		};
		window.addEventListener("hashchange", reset);
		return () => window.removeEventListener("hashchange", reset);
	}, []);

	const { room, project, intro } = useTrip();
	const [explore, setExplore] = useState(false);
	const [menu, setMenu] = useState(false),
		[lite, setLite] = useState(false),
		[ready, setReady] = useState(false),
		[still, setStill] = useState(reduced.matches);
	const home = room < 0,
		destinations = ["Origin", ...rooms],
		label = destinations[room + 1];
	const opening = useOpening(
		ready,
		home && !still && !lite && !intro && !explore && mode === "orbit",
	);
	function fallback() {
		change("orbit");
		settle();
		setLite(true);
	}
	function fly(i: number) {
		setMenu(false);
		if (still || lite || !ready) location.hash = url(i);
		else travel(url(i));
	}
	useEffect(() => {
		const key = (e: KeyboardEvent) => {
			if (document.querySelector("dialog[open]") || e.defaultPrevented) return;
			if (e.key === "Escape") {
				if (mode !== "orbit") change("orbit");
				else if (intro) settle();
				else if (menu) setMenu(false);
				else if (explore) setExplore(false);
				else location.hash = "#origin";
			}
			if (mode !== "orbit") return;
			if (menu || e.repeat) return;
			if (
				e.target !== document.body &&
				!(explore && (e.key === "ArrowRight" || e.key === "ArrowLeft"))
			)
				return;
			if (intro) {
				if (e.key === "Enter") settle();
				return;
			}
			if (e.key === "ArrowRight" || e.key === "Enter")
				fly(room === 5 ? -1 : room + 1);
			if (e.key === "ArrowLeft" && !home) fly(room - 1);
		};
		function motionChange() {
			setStill(reduced.matches);
			if (reduced.matches) settle();
		}
		window.addEventListener("keydown", key);
		reduced.addEventListener("change", motionChange);
		return () => {
			window.removeEventListener("keydown", key);
			reduced.removeEventListener("change", motionChange);
		};
	});
	return (
		<>
			{!lite && (
				<Guard fail={fallback}>
					<Suspense fallback={null}>
						<World
							opening={opening}
							mode={mode}
							change={change}
							still={still}
							exploring={explore}
							ready={() => setReady(true)}
							fail={fallback}
						/>
					</Suspense>
				</Guard>
			)}
			<div id="scan" hidden />
			{mode !== "orbit" && (
				<div className="helm">
					<div className="glass" />
					<div className="reticle" aria-hidden="true">
						+
					</div>
					<div className="instruments">
						<small>
							{label} &middot; {home ? "Earth" : "Station"} lock
						</small>
						<div id="orientation" aria-live="off" />
					</div>
					<div className="hud">
						<strong>Pilot view</strong>
						<span>Drag to look around &middot; Scroll or pinch to zoom</span>
						<div>
							<button
								type="button"
								onClick={() => window.dispatchEvent(new Event("recenter"))}
							>
								Recenter
							</button>
							<button type="button" onClick={() => change("orbit")}>
								Exit cockpit
							</button>
						</div>
					</div>
				</div>
			)}
			<main
				hidden={mode !== "orbit"}
				className={[
					home ? "home" : "inside",
					opening !== null ? "opening" : "",
					lite ? "lite" : "",
					still ? "still" : "",
					intro ? "transit" : "",
					explore && !intro && !lite ? "exploring" : "",
				].join(" ")}
			>
				{intro && (
					<div className="flight">
						<div>
							<small>MOVE TO STEER　/　0{room + 1}</small>
							<strong>{label}</strong>
							<div className="track" id="flight-progress" />
						</div>
						<button type="button" onClick={settle}>
							Skip to {home ? "Origin" : chapters[room]} →
						</button>
					</div>
				)}
				<div className="dashboard" hidden={intro}>
					<header>
						<button
							type="button"
							className="brand"
							onClick={() => {
								setMenu(false);
								location.hash = "#origin";
							}}
						>
							<span className="mark" />
							BEYOND
						</button>
						{ready && !lite && (
							<button
								type="button"
								className="explore"
								aria-label={explore ? "Return" : "Explore"}
								aria-pressed={explore}
								onClick={() => {
									setExplore(!explore);
									setMenu(false);
									window.dispatchEvent(new Event("recenter"));
								}}
							>
								{explore ? "Return" : "Explore"}
							</button>
						)}
						<button
							type="button"
							className="menu"
							aria-expanded={menu}
							onClick={() => setMenu(!menu)}
						>
							{menu ? "Close ×" : "Menu +"}
						</button>
						<nav aria-label="Portfolio" className={menu ? "open" : ""}>
							{["Origin", ...chapters].map((name, index) => {
								const destination = index - 1;
								return (
									<a
										key={name}
										href={destination < 0 ? "#origin" : url(destination)}
										aria-current={room === destination ? "page" : undefined}
										onClick={() => {
											setMenu(false);
											if (destination < 0)
												window.dispatchEvent(new Event("recenter"));
										}}
									>
										{name}
									</a>
								);
							})}
						</nav>
						<a
							className="resume"
							href={resume}
							target="_blank"
							rel="noreferrer"
						>
							Résumé ↗
						</a>
					</header>
					<section
						className="copy"
						ref={watchChapter}
						aria-label={home ? "Introduction" : chapters[room]}
						hidden={explore && !lite}
						key={room + ":" + project}
						aria-live="polite"
					>
						{home ? (
							<>
								<small>
									<b /> EARTH ORBIT　 /　 00
								</small>
								<h1 className="signature">
									Ekjot
									<br />
									Singh<span>.</span>
								</h1>
								<p>
									<strong>Applied AI &amp; web development</strong>
									<br />I build camera monitoring tools, lecture search and
									interactive websites.
								</p>
								<div className="steps">
									<button
										className="primary"
										type="button"
										onClick={() => fly(0)}
									>
										{lite ? "Explore portfolio" : "Begin expedition"}　↗
									</button>
									<a href="#projects">View work →</a>
									<a href="#contact">Hire me</a>
								</div>
							</>
						) : (
							<>
								<small>
									<b /> 0{room + 1}　/　{label}
								</small>
								<h1>{chapters[room]}</h1>
								<Chapter room={room} project={project} />
								{room === 5 ? (
									<footer>
										<a href={resume} target="_blank" rel="noreferrer">
											R&eacute;sum&eacute; &#8599;
										</a>
										<a href={github}>GitHub ↗</a>
										<a href={linkedin}>LinkedIn ↗</a>
										<a href="#origin">Return to Earth</a>
									</footer>
								) : (
									<div className="steps">
										<button
											type="button"
											aria-label="Previous destination"
											onClick={() => fly(room - 1)}
										>
											←
										</button>
										<button
											className="primary"
											type="button"
											onClick={() => fly(room + 1)}
										>
											Next · {chapters[room + 1]}　→
										</button>
									</div>
								)}
							</>
						)}
					</section>
					{!lite && (
						<div className="locator" aria-hidden="true">
							{ready ? label : "Acquiring signal"}
							<span />
						</div>
					)}
					<div className="dock">
						<div className="orbits">
							{destinations.map((n, i) => (
								<button
									key={n}
									type="button"
									aria-label={"Fly to " + n}
									title={n}
									aria-current={room + 1 === i ? "step" : undefined}
									onClick={() => {
										if (i !== room + 1) fly(i - 1);
									}}
								>
									<i />
									<span>{n}</span>
								</button>
							))}
						</div>
						<div className="controls">
							{!lite && ready && (
								<button
									type="button"
									aria-label="Reset camera"
									title="Reset camera"
									onClick={() => window.dispatchEvent(new Event("recenter"))}
								>
									&#8634; <span>Reset</span>
								</button>
							)}
							<Log room={room} fly={fly} />
							{!lite && ready && (
								<button type="button" onClick={() => change("cockpit")}>
									Cockpit
								</button>
							)}
							<Ambience />
							{!lite && (
								<button type="button" onClick={() => setStill(!still)}>
									Motion {still ? "off" : "on"}
								</button>
							)}
							<button
								type="button"
								onClick={() => {
									setReady(false);
									setExplore(false);
									setLite(!lite);
								}}
							>
								{lite ? "Try 3D" : "Lightweight view"}
							</button>
						</div>
					</div>
				</div>
			</main>
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<Portfolio />);
