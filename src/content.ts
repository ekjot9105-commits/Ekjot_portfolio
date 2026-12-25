export const chapters = [
	"Education",
	"Projects",
	"Skills",
	"Experience",
	"Certifications",
	"Contact",
];
export const rooms = [
	"Valley study",
	"Night observatory",
	"Waterwheel forge",
	"Cedar campus",
	"Summit library",
	"Lakeside relay",
];
export const github = "https://github.com/ekjot9105-commits";
export const linkedin = "https://www.linkedin.com/in/ekjot-singh-088814374/";
export const email = "ekjot2727@gmail.com";
export const projects = [
	{
		slug: "drishti",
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
		name: "Station 07",
		title: "A portfolio you can explore",
		repo: "Ekjot_portfolio",
		tools: "React · TypeScript · Three.js · WebGL",
		summary:
			"I designed and built this site for two kinds of visitors. You can follow the signal into the mountains or jump straight to a project from the header.",
		detail:
			"I modelled the suspension bridge and station with procedural geometry, reused meshes across the landscape and built a camera route between exhibits. Each chapter has a direct link and a lightweight reading view.",
		limit:
			"The distant mountain panorama is generated artwork. The nearer ridges, bridge and station move in perspective as the camera travels.",
	},
];
export const pulls = [
	[
		878,
		"PDF evaluation",
		"I corrected the page count per student and added a clear error for unreadable files.",
	],
	[
		873,
		"Teacher accounts",
		"I added teacher provisioning, checked account roles and removed password hashes from responses.",
	],
	[
		877,
		"Assessment modes",
		"I mapped concepts to written, observed or combined assessment modes.",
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
