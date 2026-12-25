import { Inquiry, Guide, Ambience } from "./Station";
import {
	Component,
	lazy,
	Suspense,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { go, useTrip, travel, settle } from "./navigation";
import {
	chapters,
	rooms,
	projects,
	pulls,
	skills,
	github,
	email,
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
const url = (i: number) => "#" + (chapters[i]?.toLowerCase() ?? "ridge");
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
	const { place, room, project, intro } = useTrip();
	const [lite, setLite] = useState(false),
		[ready, setReady] = useState(false),
		[still, setStill] = useState(reduced.matches),
		[menu, setMenu] = useState(false);
	const moving = place === "crossing",
		inside = place === "station";
	useEffect(() => {
		function key(e: KeyboardEvent) {
			if (document.querySelector("dialog[open]")) return;
			if (e.key === "Escape") {
				if (menu) setMenu(false);
				else if (intro) settle();
				else go("back");
			}
			if (
				e.key === "Enter" &&
				e.target === document.body &&
				!e.repeat &&
				place === "ridge"
			)
				go("enter", still || lite || !ready);
		}
		function change() {
			setStill(reduced.matches);
			if (reduced.matches) {
				settle();
				if (moving) go("skip");
			}
		}
		window.addEventListener("keydown", key);
		reduced.addEventListener("change", change);
		return () => {
			window.removeEventListener("keydown", key);
			reduced.removeEventListener("change", change);
		};
	}, [menu, place, still, lite, ready, intro, moving]);
	function fallback() {
		settle();
		setLite(true);
		if (moving) go("skip");
	}
	return (
		<>
			{!lite && (
				<Guard fail={fallback}>
					<Suspense fallback={null}>
						<World still={still} ready={() => setReady(true)} fail={fallback} />
					</Suspense>
				</Guard>
			)}
			<main
				className={[
					moving ? "moving crossing" : "",
					intro ? "passage" : "",
					inside ? "inside" : "",
					lite ? "lite" : "",
					still ? "still" : "",
				].join(" ")}
			>
				{intro && (
					<div className={"film scene" + room} key={room}>
						<div>
							<small>Station 07???0{room + 1} / 06</small>
							<strong>{rooms[room]}</strong>
							<div className="route">
								{rooms.map((n, i) => (
									<span key={n} className={i <= room ? "lit" : ""} />
								))}
							</div>
						</div>
						<button type="button" onClick={settle}>
							Skip to {chapters[room]} →
						</button>
					</div>
				)}
				<header>
					<button
						type="button"
						className="brand"
						onClick={() => {
							setMenu(false);
							go("reset");
						}}
					>
						◉　Ekjot Singh
					</button>
					<button
						className="menu"
						type="button"
						aria-expanded={menu}
						onClick={() => setMenu(!menu)}
					>
						{menu ? "Close" : "Menu"}
					</button>
					<nav className={menu ? "open" : ""}>
						{chapters.map((name, i) => (
							<a
								href={url(i)}
								key={name}
								aria-current={room === i ? "page" : undefined}
								onClick={() => setMenu(false)}
							>
								{name}
							</a>
						))}
					</nav>
				</header>
				<section
					className="copy"
					key={place + room + ":" + project + intro}
					aria-live="polite"
				>
					{inside ? (
						<>
							<small>
								0{room + 1}　✦　{rooms[room]}
							</small>
							<h1>{chapters[room]}</h1>
							<Chapter room={room} project={project} />
							{room < 5 && (
								<div className="steps">
									<a
										href={url(room - 1)}
										onClick={(e) => {
											if (
												room > 0 &&
												!still &&
												!lite &&
												!e.ctrlKey &&
												!e.metaKey &&
												!e.shiftKey
											) {
												e.preventDefault();
												travel(url(room - 1));
											}
										}}
										aria-label={room ? "Previous chapter" : "Back to ridge"}
									>
										←
									</a>
									<a
										className="primary"
										href={url(room + 1)}
										onClick={(e) => {
											if (
												!still &&
												!lite &&
												!e.ctrlKey &&
												!e.metaKey &&
												!e.shiftKey
											) {
												e.preventDefault();
												travel(url(room + 1));
											}
										}}
									>
										Next · {chapters[room + 1]}　→
									</a>
								</div>
							)}
						</>
					) : moving ? (
						<button
							type="button"
							className="primary"
							onClick={() => go("skip")}
						>
							Skip crossing →
						</button>
					) : (
						<>
							<small>The Last Signal　✦　Station 07</small>
							<h1
								className="signature"
								onPointerMove={(e) => {
									const el = e.currentTarget;
									el.style.setProperty(
										"--spot",
										e.clientX - el.getBoundingClientRect().left + "px",
									);
								}}
							>
								Ekjot
								<br />
								<i>Singh.</i>
							</h1>
							<p>
								Web designer &amp; applied AI developer
								<br />
								based in Rajasthan, India.
							</p>
							<button
								type="button"
								className="primary"
								disabled={!ready && !lite}
								onClick={() => go("enter", still || lite)}
							>
								{lite
									? "Explore portfolio"
									: ready
										? "Enter station　→"
										: "Loading world…"}
							</button>
							<div className="shortcuts">
								<a href="#projects">View work</a>
								<a href="#contact">Hire me</a>
								<a href="./Ekjot-Singh.pdf" target="_blank" rel="noreferrer">
									Résumé ↗
								</a>
							</div>
						</>
					)}{" "}
				</section>
				{room === 5 && (
					<footer>
						<div>
							<strong>Ekjot Singh</strong>
							<br />© 2026 · Jaipur, India
						</div>
						<a href={github}>GitHub ↗</a>
						<a href={linkedin}>LinkedIn ↗</a>
						<a href={"mailto:" + email}>Email ↗</a>
						<a href="#ridge">Back to ridge ↑</a>
					</footer>
				)}
				<div className="controls">
					<button type="button" onClick={() => go("reset")}>
						{moving ? "← Back" : inside ? "← Back to ridge" : "Reset view"}
					</button>
					<Ambience />
					{!lite && (
						<button
							type="button"
							aria-pressed={!still}
							onClick={() => {
								setStill(!still);
								if (moving) go("skip");
							}}
						>
							Motion {still ? "off" : "on"}
						</button>
					)}
					<button
						type="button"
						onClick={() => {
							if (lite) {
								setReady(false);
								setLite(false);
							} else fallback();
						}}
					>
						{lite ? "Try 3D" : "Lightweight view"}
					</button>
				</div>
			</main>
			{!moving && !lite && <Guide room={room} intro={intro} />}
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
