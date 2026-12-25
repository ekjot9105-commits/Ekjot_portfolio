import { Log, Inquiry, Ambience } from "./Station";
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
} from "./content";
import "./style.css";
import { Archive } from "./Archive";
const World = lazy(() => import("./World"));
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
					<Archive project={project} />
					<p>{p.summary}</p>
					<div className="meta">{p.tools}</div>
					<details>
						<summary>How it works</summary>
						<p>{p.detail}</p>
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
						As an open-source contribution intern, I worked on a literacy and
						numeracy assessment platform. Maintainers merged four of my changes.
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
					<p>
						I’m open to freelance web projects and machine learning internships.
						Tell me what you’re building and who it’s for.
					</p>
					<Inquiry />
				</>
			);
	}
}
function App() {
	const [mode, change] = useState<"orbit" | "cockpit" | "dock">("orbit");
	useEffect(() => {
		const reset = () => change("orbit");
		window.addEventListener("hashchange", reset);
		return () => window.removeEventListener("hashchange", reset);
	}, []);

	const { room, project, intro } = useTrip();
	const [menu, setMenu] = useState(false),
		[lite, setLite] = useState(false),
		[ready, setReady] = useState(false),
		[still, setStill] = useState(reduced.matches);
	const home = room < 0,
		destinations = ["Origin", ...rooms],
		label = destinations[room + 1];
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
				else if (menu) setMenu(false);
				else if (intro) settle();
				else location.hash = "#origin";
			}
			if (mode !== "orbit") return;
			if (e.target !== document.body || menu || e.repeat) return;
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
							mode={mode}
							change={change}
							still={still}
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
					<div className="reticle">+</div>
					<div className="hud">
						<small>BEYOND / {label}</small>
						<strong id="lock">
							{mode === "dock" ? "Aligning · Approach" : "Pilot view"}
						</strong>
						<span>
							{mode === "dock"
								? "Automatic guidance"
								: "Drag to look around · Scroll to zoom"}
						</span>
						<div>
							{!home && mode === "cockpit" && (
								<button type="button" onClick={() => change("dock")}>
									Dock
								</button>
							)}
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
					lite ? "lite" : "",
					still ? "still" : "",
					intro ? "transit" : "",
				].join(" ")}
			>
				{intro && (
					<div className="flight">
						<div>
							<small>MOVE TO STEER　/　0{room + 1}</small>
							<strong>{label}</strong>
							<div className="track" />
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
						<button
							type="button"
							className="menu"
							aria-expanded={menu}
							onClick={() => setMenu(!menu)}
						>
							{menu ? "Close ×" : "Menu +"}
						</button>
						<nav className={menu ? "open" : ""}>
							{chapters.map((name, i) => (
								<a
									key={name}
									href={url(i)}
									aria-current={i === room ? "page" : undefined}
									onClick={() => setMenu(false)}
								>
									{name}
								</a>
							))}
						</nav>
						<a
							className="resume"
							href="./Ekjot-Singh.pdf"
							target="_blank"
							rel="noreferrer"
						>
							Résumé ↗
						</a>
					</header>
					<section
						className="copy"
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
									Web designer &amp; applied AI developer <br />
									based in Jaipur, India.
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
									&#8634;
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
if (root) createRoot(root).render(<App />);
