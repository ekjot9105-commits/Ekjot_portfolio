import {
	Component,
	lazy,
	Suspense,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { go, useTrip } from "./navigation";
import "./style.css";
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
function App() {
	const place = useTrip((s) => s.place);
	const [lite, setLite] = useState(false);
	const [ready, setReady] = useState(false);
	const [still, setStill] = useState(reduced.matches);
	const [work, setWork] = useState(false);
	function fallback() {
		setLite(true);
		go("reset");
	}
	useEffect(() => {
		function key(e: KeyboardEvent) {
			if (e.key === "Escape") {
				if (work) setWork(false);
				else go("back");
			}
			if (
				e.key === "Enter" &&
				e.target === document.body &&
				!e.repeat &&
				!work &&
				!lite &&
				ready
			)
				go("enter", still);
		}
		function change() {
			setStill(reduced.matches);
			if (reduced.matches) go("skip");
		}
		window.addEventListener("keydown", key);
		reduced.addEventListener("change", change);
		return () => {
			window.removeEventListener("keydown", key);
			reduced.removeEventListener("change", change);
		};
	}, [work, lite, ready, still]);
	const moving = place === "crossing";
	return (
		<>
			{!lite && (
				<Guard fail={fallback}>
					<Suspense fallback={null}>
						<World still={still} ready={() => setReady(true)} fail={fallback} />
					</Suspense>
				</Guard>
			)}
			<main className={moving ? "moving" : ""}>
				<header>
					<strong>◉　THE LAST SIGNAL</strong>
					<nav>
						<button
							type="button"
							onClick={() =>
								place === "station" ? go("back") : setWork(!work)
							}
						>
							{work || place === "station" ? "Close" : "Work"}
						</button>
						<a href="mailto:ekjot2727@gmail.com">Contact ↗</a>
					</nav>
				</header>
				<div className="copy" aria-live="polite">
					{work || place === "station" ? (
						<>
							<small>02 / STATION ARCHIVE</small>
							<h1>
								Selected
								<br />
								<i>work.</i>
							</h1>
							<a href="https://github.com/ekjot9105-commits/DRISHTI">
								DRISHTI · Computer vision ↗
							</a>
							<a href="https://github.com/ekjot9105-commits/rag_based_AI">
								Lecture assistant · Retrieval ↗
							</a>
							<a href="https://github.com/vicharanashala/fln/pull/878">
								FLN · Open source ↗
							</a>
							<button
								type="button"
								onClick={() => {
									setWork(false);
									go("back");
								}}
							>
								← Back to ridge
							</button>
						</>
					) : moving ? (
						<button type="button" onClick={() => go("skip")}>
							Skip crossing →
						</button>
					) : (
						<>
							<small>01 / MOUNTAIN RIDGE</small>
							<h1>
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
								onClick={() => (lite ? setWork(true) : go("enter", still))}
								disabled={!lite && !ready}
							>
								{lite
									? "View work"
									: ready
										? "Enter station　 →"
										: "Loading world…"}
							</button>
						</>
					)}
				</div>
				<footer>
					{lite ? (
						<span>Lightweight view</span>
					) : (
						<>
							<button
								type="button"
								onClick={() => {
									setWork(false);
									go("reset");
								}}
							>
								{moving ? "← Back" : "Reset view"}
							</button>
							<span>{moving ? "CROSSING" : "DRAG TO LOOK"}</span>
						</>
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
				</footer>
			</main>
		</>
	);
}
createRoot(document.getElementById("root")!).render(<App />);
