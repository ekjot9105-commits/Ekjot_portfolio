export const chapters = [
	"Education",
	"Projects",
	"Skills",
	"Experience",
	"Certifications",
	"Contact",
];
export const rooms = [
	"Genesis",
	"Kepler",
	"Helios",
	"Titan",
	"Atlas",
	"Voyager",
];
export const github = "https://github.com/ekjot9105-commits";
export const linkedin = "https://www.linkedin.com/in/ekjot-singh-088814374/";
export const email = "ekjot2727@gmail.com";
// Pin implementation links to the revisions reviewed for each case study.
export const projects = [
	{
		slug: "drishti",
		flow: ["Camera feed", "YOLOv8 + ByteTrack", "Incident log", "PDF report"],
		implementation:
			"1dddd3f5b5410d6b255864012d3964ce846fe385/backend/app/api/reports.py",
		sourceLabel: "PDF generation",
		problem:
			"Reviewing hours of footage makes brief safety incidents easy to miss.",
		result:
			"Operators can replay flagged incidents and export a report for review.",
		name: "DRISHTI",
		title: "Safety monitoring for existing cameras",
		repo: "DRISHTI",
		tools: "Python · YOLOv8 · ByteTrack · FastAPI · React",
		summary:
			"I built a dashboard that turns camera footage into a timeline of incidents. Operators can inspect a flagged event and export a PDF report.",
		detail:
			"YOLOv8 detects people and vehicles. ByteTrack keeps their identities consistent across frames so the system can flag a tripwire crossing or prolonged stay. I used WebSockets for live updates and SQLite for incident records.",
		limit:
			"Fight detection uses motion and proximity rules. A busy crowd can trigger a false alert, so an operator still needs to review the footage.",
	},
	{
		slug: "lecture",
		flow: [
			"Recorded audio",
			"Transcript chunks",
			"Cosine similarity",
			"Answer with context",
		],
		implementation:
			"502525a96cfe08c6ae6c73a44fb1347918aead53/process_incoming.py",
		sourceLabel: "Passage retrieval",
		problem:
			"Students often remember a concept but forget which recording covered it.",
		result:
			"A question retrieves relevant lecture passages before the model generates an answer.",
		name: "Lecture AI",
		title: "A teaching assistant for recorded lectures",
		repo: "rag_based_AI",
		tools: "Python · Pandas · Embeddings · Joblib",
		summary:
			"I built a way for students to ask questions across lecture videos and retrieve relevant explanations without scrubbing through recordings.",
		detail:
			"The pipeline turns lecture audio into structured text, encodes passages as vectors and stores them for reuse. At question time it finds related passages and supplies them to a language model as context.",
		limit:
			"A poor transcript can hide the right passage. The first thing I check is what the system retrieved before judging the answer.",
	},
	{
		slug: "lexora",
		flow: [
			"Agreements",
			"Clause extraction",
			"Clause matching",
			"Cited changes",
		],
		implementation:
			"709575e3e40f28d56b19e273db49bf2c12a2967c/backend/app/engine.py",
		sourceLabel: "Clause comparison",
		problem: "Small changes in agreement terms can be hard to spot.",
		result:
			"Readers can compare clauses side by side and check the original wording.",
		name: "Lexora",
		title: "Comparing legal documents",
		repo: "Legal-Document-Intelligence-Platform",
		tools: "Document search · Clause comparison · AI",
		summary:
			"Lexora helps readers compare agreements and trace explanations back to the wording of a document.",
		detail:
			"The workflow starts with a clause rather than an empty chat box. A reader can compare related terms across agreements and review the underlying language alongside an explanation.",
		limit:
			"The original agreement remains the reference. Generated explanations need human review.",
	},
	{
		slug: "station",
		flow: [
			"Route selection",
			"Camera path",
			"WebGL scene",
			"Interactive chapter",
		],
		implementation: "b5a1577619680fa74389e210b657719bfcc68c34/src/World.tsx",
		sourceLabel: "Flight renderer",
		problem:
			"A cinematic introduction can slow down someone reviewing a résumé.",
		result:
			"Visitors can open a printable overview without loading the 3D scene.",
		name: "BEYOND",
		title: "A portfolio you can explore",
		repo: "Ekjot_portfolio",
		tools: "React · TypeScript · Three.js · WebGL",
		summary:
			"I designed and built this site for two kinds of visitors. Fly between seven orbits or open a project directly from the header.",
		detail:
			"I built a spacecraft, rotating research facilities and a continuous camera route in Three.js. I used instancing for debris and shaders for atmospheric lighting. Each chapter has a direct link and a lightweight reading view.",
		limit:
			"The distances are compressed for navigation. A lightweight mode keeps the same content available without WebGL.",
	},
];
export const pulls = [
	[
		878,
		"PDF evaluation",
		"I corrected the default from two pages per child to three. Corrupt PDFs now return HTTP 400 instead of leaving the request hanging.",
	],
	[
		873,
		"Teacher accounts",
		"I added teacher provisioning, checked account roles and removed password hashes from responses.",
	],
	[
		877,
		"Assessment modes",
		"I mapped 29 Balvatika concepts to written, observed or combined assessment modes.",
	],
	[
		864,
		"Contributor onboarding",
		"I documented how new contributors can get started with the repository.",
	],
] as const;
export const skills = [
	[
		"Vision",
		"Python, OpenCV, YOLOv8 and ByteTrack for detection, tracking and event review.",
		"drishti",
	],
	[
		"ML & retrieval",
		"NumPy, Pandas, scikit-learn, XGBoost and embeddings for modelling and search.",
		"lecture",
	],
	[
		"Web & 3D",
		"React, TypeScript, Three.js, FastAPI and SQL for interactive sites and dashboards.",
		"station",
	],
];
