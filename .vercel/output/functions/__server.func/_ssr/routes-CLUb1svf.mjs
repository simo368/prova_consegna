import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as useLenis, t as ReactLenis } from "../_libs/lenis.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as require_lib } from "../_libs/jszip+[...].mjs";
import { n as gsapWithCSS, t as ScrollTrigger } from "../_libs/gsap.mjs";
import { a as ChevronRight, i as Download, o as ChevronLeft, r as Heart, s as Check, t as X } from "../_libs/lucide-react.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-CLUb1svf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
var PROJECT = {
	name: "Villa Aurea",
	client: "Elena Conti",
	photographer: "Giulia Ferrante",
	studio: "D.OLTRE",
	wordmark: "D.oltre",
	payoff: "STUDIO & BEYOND",
	service: "Editoriale di architettura e ritratto",
	location: "Tremezzo, Lago di Como",
	shoot: "14.11.2026",
	delivery: "20.12.2026",
	cover: "photo-1613490493576-7fde63acd811"
};
var MB = 1048576;
var PHOTOS = [
	{
		id: "va-001",
		index: "001",
		filename: "VA-001.jpg",
		title: "Facciata al crepuscolo",
		category: "architettura",
		frame: "feature",
		image: "photo-1613490493576-7fde63acd811",
		bytes: Math.round(18.6 * MB),
		width: 7952,
		height: 5304,
		camera: "Hasselblad X2D",
		note: "Tenere questa come apertura della sequenza. La luce è quella delle 17:40."
	},
	{
		id: "va-002",
		index: "002",
		filename: "VA-002.jpg",
		title: "Ritratto, luce nord",
		category: "ritratto",
		frame: "portrait",
		image: "photo-1534528741775-53994a69daeb",
		bytes: Math.round(14.2 * MB),
		width: 6704,
		height: 8376,
		camera: "Leica M11",
		note: ""
	},
	{
		id: "va-003",
		index: "003",
		filename: "VA-003.jpg",
		title: "La poltrona",
		category: "dettaglio",
		frame: "tall",
		image: "photo-1586023492125-27b2c045efd7",
		bytes: Math.round(11.4 * MB),
		width: 5304,
		height: 7952,
		camera: "Hasselblad X2D",
		note: "Dettaglio del salone. Utile se serve una copertina verticale."
	},
	{
		id: "va-004",
		index: "004",
		filename: "VA-004.jpg",
		title: "Salone",
		category: "architettura",
		frame: "wide",
		image: "photo-1600210492486-724fe5c67fb0",
		bytes: Math.round(16.8 * MB),
		width: 7952,
		height: 4970,
		camera: "Hasselblad X2D",
		note: ""
	},
	{
		id: "va-005",
		index: "005",
		filename: "VA-005.jpg",
		title: "Nel giardino",
		category: "lifestyle",
		frame: "portrait",
		image: "photo-1524504388940-b1c1722653e1",
		bytes: Math.round(13.1 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: "Movimento naturale, non in posa. Preferita in camera."
	},
	{
		id: "va-006",
		index: "006",
		filename: "VA-006.jpg",
		title: "Tessuti",
		category: "dettaglio",
		frame: "square",
		image: "photo-1490481651871-ab68de25d43d",
		bytes: Math.round(9.8 * MB),
		width: 6144,
		height: 6144,
		camera: "Hasselblad X2D",
		note: ""
	},
	{
		id: "va-007",
		index: "007",
		filename: "VA-007.jpg",
		title: "Profilo",
		category: "ritratto",
		frame: "portrait",
		image: "photo-1506794778202-cad84cf45f1d",
		bytes: Math.round(12.6 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: ""
	},
	{
		id: "va-008",
		index: "008",
		filename: "VA-008.jpg",
		title: "La vasca",
		category: "architettura",
		frame: "bleed",
		image: "photo-1512917774080-9991f1c4c750",
		bytes: Math.round(21.4 * MB),
		width: 8256,
		height: 4128,
		camera: "Hasselblad X2D",
		note: "Orizzontale piena. Funziona da sola, a tutta pagina."
	},
	{
		id: "va-009",
		index: "009",
		filename: "VA-009.jpg",
		title: "Dettaglio del volto",
		category: "ritratto",
		frame: "square",
		image: "photo-1531746020798-e6953c6e8e04",
		bytes: Math.round(10.2 * MB),
		width: 6144,
		height: 6144,
		camera: "Leica M11",
		note: ""
	},
	{
		id: "va-010",
		index: "010",
		filename: "VA-010.jpg",
		title: "Luce sul volume",
		category: "architettura",
		frame: "feature",
		image: "photo-1600607687939-ce8a6c25118c",
		bytes: Math.round(17.9 * MB),
		width: 7952,
		height: 5304,
		camera: "Hasselblad X2D",
		note: "Interno principale. Bilanciamento lasciato neutro."
	},
	{
		id: "va-011",
		index: "011",
		filename: "VA-011.jpg",
		title: "Il passaggio",
		category: "lifestyle",
		frame: "portrait",
		image: "photo-1469334031218-e382a71b716b",
		bytes: Math.round(12.2 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: ""
	},
	{
		id: "va-012",
		index: "012",
		filename: "VA-012.jpg",
		title: "Superfici",
		category: "dettaglio",
		frame: "square",
		image: "photo-1616486338812-3dadae4b4ace",
		bytes: Math.round(9.4 * MB),
		width: 6144,
		height: 6144,
		camera: "Hasselblad X2D",
		note: ""
	},
	{
		id: "va-013",
		index: "013",
		filename: "VA-013.jpg",
		title: "Alla finestra",
		category: "ritratto",
		frame: "portrait",
		image: "photo-1488426862026-3ee34a7d66df",
		bytes: Math.round(13.7 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: "Sguardo fuori campo. Non ritagliare la mano."
	},
	{
		id: "va-014",
		index: "014",
		filename: "VA-014.jpg",
		title: "Cappotto giallo",
		category: "lifestyle",
		frame: "portrait",
		image: "photo-1515886657613-9f3515b0c78f",
		bytes: Math.round(14.8 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: ""
	},
	{
		id: "va-015",
		index: "015",
		filename: "VA-015.jpg",
		title: "Cucina",
		category: "architettura",
		frame: "wide",
		image: "photo-1600566753086-00f18fb6b3ea",
		bytes: Math.round(15.5 * MB),
		width: 7952,
		height: 4970,
		camera: "Hasselblad X2D",
		note: ""
	},
	{
		id: "va-016",
		index: "016",
		filename: "VA-016.jpg",
		title: "Verde interno",
		category: "dettaglio",
		frame: "tall",
		image: "photo-1616046229478-9901c5536a45",
		bytes: Math.round(11.1 * MB),
		width: 5304,
		height: 7952,
		camera: "Hasselblad X2D",
		note: "Un verde solo, non una serie di piante."
	},
	{
		id: "va-017",
		index: "017",
		filename: "VA-017.jpg",
		title: "Studio bianco",
		category: "architettura",
		frame: "square",
		image: "photo-1554995207-c18c203602cb",
		bytes: Math.round(12.9 * MB),
		width: 6144,
		height: 6144,
		camera: "Hasselblad X2D",
		note: ""
	},
	{
		id: "va-018",
		index: "018",
		filename: "VA-018.jpg",
		title: "Atelier",
		category: "lifestyle",
		frame: "portrait",
		image: "photo-1529626455594-4ff0802cfb7e",
		bytes: Math.round(13.4 * MB),
		width: 5580,
		height: 7440,
		camera: "Leica M11",
		note: "Chiusura possibile della selezione ritratti."
	}
];
var FILTERS = [
	{
		id: "tutte",
		label: "Tutte"
	},
	{
		id: "architettura",
		label: "Architettura"
	},
	{
		id: "ritratto",
		label: "Ritratto"
	},
	{
		id: "dettaglio",
		label: "Dettaglio"
	},
	{
		id: "lifestyle",
		label: "Lifestyle"
	}
];
function photosFor(filter) {
	if (filter === "tutte") return PHOTOS;
	return PHOTOS.filter((photo) => photo.category === filter);
}
function sumBytes(list) {
	return list.reduce((total, photo) => total + photo.bytes, 0);
}
function formatSize(bytes) {
	const mb = bytes / MB;
	if (mb >= 10) return `${mb.toFixed(0)} MB`;
	return `${mb.toFixed(1)} MB`;
}
function photoUrl(photo, width) {
	return `https://images.unsplash.com/${photo.image}?auto=format&fit=crop&w=${width}&q=72`;
}
function coverUrl(width) {
	return `https://images.unsplash.com/${PROJECT.cover}?auto=format&fit=crop&crop=entropy&w=${width}&q=72`;
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function Wordmark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-baseline font-sans text-paper", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium leading-none tracking-tight",
			children: "D"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "wordmark-rest leading-none tracking-tight",
			children: ".oltre"
		})]
	});
}
var FACTS = [
	["Progetto", PROJECT.name],
	["Cliente", PROJECT.client],
	["Servizio", PROJECT.service],
	["Luogo", PROJECT.location],
	["Shooting", PROJECT.shoot],
	["Consegna", PROJECT.delivery],
	["Fotografa", PROJECT.photographer],
	["Studio", PROJECT.studio],
	["Fotografie", String(PHOTOS.length)],
	["Originali", formatSize(sumBytes(PHOTOS))],
	["Formato", "JPEG · sRGB"]
];
function Colophon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "progetto",
		className: "border-t border-mist/20 px-5 py-20 md:px-10 md:py-28 lg:px-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-meta text-mist",
				children: "Scheda di consegna"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-section leading-display mt-4 font-light",
				children: "Progetto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-12 max-w-3xl",
				children: FACTS.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-6 border-b border-mist/15 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "w-32 shrink-0 text-xs tracking-meta text-mist uppercase",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-base",
						children: value
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-16 flex flex-col gap-4 border-t border-mist/20 pt-8 sm:flex-row sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { className: "text-3xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "max-w-xs text-sm leading-relaxed text-mist",
					children: [PROJECT.payoff, ". La selezione e le note restano in questo browser, in attesa di un link privato."]
				})]
			})
		]
	});
}
function Cover({ favorites, onDownload, onGallery, onSelection }) {
	const weight = formatSize(sumBytes(PHOTOS));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative flex min-h-svh flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: coverUrl(2e3),
				srcSet: `${coverUrl(900)} 900w, ${coverUrl(1400)} 1400w, ${coverUrl(2e3)} 2000w`,
				sizes: "100vw",
				alt: "",
				className: "absolute inset-0 size-full object-cover",
				fetchPriority: "high"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/30" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "writing-vertical absolute bottom-36 left-6 z-10 hidden text-xs tracking-meta text-mist lg:block",
				children: "Link privato"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative z-10 flex items-center justify-between px-5 pt-6 md:px-10 lg:px-16 lg:pt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-meta text-paper",
					children: "D.oltre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs tracking-meta text-mist",
					children: ["Consegna · ", PROJECT.delivery]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 mt-auto px-5 pt-24 pb-8 md:px-10 md:pb-10 lg:px-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "cover-rise text-xs tracking-meta text-mist",
						children: PROJECT.service
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "cover-rise rise-1 font-display text-hero leading-display mt-4 font-light",
						children: [
							"Villa",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Aurea"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "cover-rise rise-2 mt-5 font-display text-2xl font-light italic md:text-3xl",
						children: ["per ", PROJECT.client]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cover-rise rise-3 mt-10 flex flex-col gap-8 border-t border-mist/25 pt-6 md:flex-row md:items-end md:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "flex gap-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs tracking-meta text-mist",
									children: "Fotografie"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-2 font-display text-4xl font-light tabular-nums",
									children: PHOTOS.length
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-px bg-mist/25" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs tracking-meta text-mist",
									children: "Originali"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-2 font-display text-4xl font-light tabular-nums",
									children: weight
								})] })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onDownload,
							className: "motion-press h-12 border border-paper px-6 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink",
							children: "Scarica tutto"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cover-rise rise-4 mt-6 flex items-center justify-between gap-4 text-xs tracking-meta text-mist uppercase",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onSelection,
								className: "motion-press h-11",
								children: ["Preferiti ", favorites]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onGallery,
								className: "motion-press h-11",
								children: "Scorri la consegna"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "hidden sm:block",
								children: PROJECT.photographer
							})
						]
					})
				]
			})
		]
	});
}
function saveBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}
async function downloadPhoto(photo, signal) {
	const response = await fetch(photoUrl(photo, 1800), { signal });
	if (!response.ok) throw new Error(photo.filename);
	saveBlob(await response.blob(), photo.filename);
}
async function downloadArchive(photos, filename, onProgress, signal) {
	const zip = new import_lib.default();
	const folder = zip.folder("Villa-Aurea");
	if (!folder) throw new Error("archivio");
	for (let index = 0; index < photos.length; index += 1) {
		if (signal?.aborted) return;
		const photo = photos[index];
		if (!photo) continue;
		onProgress(index / photos.length, photo.filename);
		const response = await fetch(photoUrl(photo, 1400), { signal });
		if (!response.ok) throw new Error(photo.filename);
		folder.file(photo.filename, await response.arrayBuffer());
	}
	if (signal?.aborted) return;
	const lines = [
		`${PROJECT.studio}  ·  ${PROJECT.wordmark}`,
		PROJECT.payoff,
		"",
		PROJECT.name,
		`Cliente  ${PROJECT.client}`,
		`Fotografa  ${PROJECT.photographer}`,
		`Shooting  ${PROJECT.shoot}`,
		`Consegna  ${PROJECT.delivery}`,
		"",
		"Questo archivio contiene le prove web della consegna.",
		"",
		...photos.map((photo) => `${photo.filename}  ${photo.title}`)
	];
	folder.file("LEGGIMI.txt", lines.join("\n"));
	onProgress(.94, "Compressione");
	const blob = await zip.generateAsync({ type: "blob" });
	if (signal?.aborted) return;
	onProgress(1, filename);
	saveBlob(blob, filename);
}
function DownloadDialog({ photos, filename, onClose, onDone }) {
	const [ratio, setRatio] = (0, import_react.useState)(0);
	const [label, setLabel] = (0, import_react.useState)("Preparazione");
	const [phase, setPhase] = (0, import_react.useState)(photos.length === 0 ? "empty" : "working");
	(0, import_react.useEffect)(() => {
		const previous = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = previous;
		};
	}, []);
	const onCloseRef = (0, import_react.useRef)(onClose);
	const onDoneRef = (0, import_react.useRef)(onDone);
	onCloseRef.current = onClose;
	onDoneRef.current = onDone;
	(0, import_react.useEffect)(() => {
		if (photos.length === 0) return;
		const controller = new AbortController();
		let cancelled = false;
		downloadArchive(photos, filename, (next, name) => {
			if (!cancelled) {
				setRatio(next);
				setLabel(name);
			}
		}, controller.signal).then(() => {
			if (cancelled || controller.signal.aborted) return;
			setPhase("done");
			onDoneRef.current(`${filename} · pronto`);
			window.setTimeout(() => {
				if (!cancelled) onCloseRef.current();
			}, 1400);
		}).catch((error) => {
			if (cancelled || controller.signal.aborted) return;
			if (error instanceof DOMException && error.name === "AbortError") return;
			setPhase("error");
		});
		return () => {
			cancelled = true;
			controller.abort();
		};
	}, [filename, photos]);
	const percent = Math.round(ratio * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-70 grid place-items-end bg-ink/75 p-4 sm:place-items-center",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "archive-title",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-paper p-7 text-ink sm:p-8",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-meta text-ink/55",
					children: "Archivio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "archive-title",
					className: "font-display mt-3 text-4xl leading-none font-light",
					children: phase === "done" ? "Pronto" : phase === "error" ? "Interrotto" : "Prove web"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm leading-relaxed text-ink/70",
					children: phase === "empty" ? "La selezione è vuota. Segna almeno una fotografia." : phase === "error" ? "Non è stato possibile preparare l'archivio. Riprova tra un momento." : `${photos.length} fotografie · ${formatSize(sumBytes(photos))} di originali indicati. Il file che scarichi è la prova web.`
				}),
				phase === "working" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-px w-full bg-ink/15",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-px origin-left bg-cobalt",
							style: { transform: `scaleX(${Math.max(ratio, .04)})` }
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 flex justify-between text-xs tracking-meta text-ink/55 tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate pr-4",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [percent, "%"] })]
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "motion-press mt-8 h-11 text-xs tracking-meta uppercase",
					children: phase === "working" ? "Annulla" : "Chiudi"
				})
			]
		})
	});
}
function PhotoImage({ photo, alt, widths, sizes, className, priority = false, onLoad }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("absolute inset-0 grid place-items-center bg-anthracite px-4 text-center text-xs tracking-meta text-mist", className),
		children: "Immagine non disponibile"
	});
	const largest = widths[widths.length - 1] ?? 1200;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: photoUrl(photo, largest),
		srcSet: widths.map((width) => `${photoUrl(photo, width)} ${width}w`).join(", "),
		sizes,
		alt,
		className,
		loading: priority ? "eager" : "lazy",
		decoding: "async",
		draggable: false,
		onLoad,
		onError: () => setFailed(true)
	});
}
if (typeof window !== "undefined") gsapWithCSS.registerPlugin(ScrollTrigger);
var LENIS_OPTIONS = {
	autoRaf: true,
	lerp: .085,
	anchors: true
};
function MotionRoot({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReactLenis, {
		root: true,
		options: LENIS_OPTIONS,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollTriggerSync, {}), children]
	});
}
function ScrollTriggerSync() {
	const sync = (0, import_react.useCallback)(() => {
		ScrollTrigger.update();
	}, []);
	useLenis(sync, []);
	return null;
}
function useScrollTo() {
	const lenis = useLenis();
	return (id) => {
		const target = document.getElementById(id);
		if (!target) return;
		if (lenis) lenis.scrollTo(target, {
			offset: -80,
			duration: .85
		});
		else target.scrollIntoView();
	};
}
function refreshMotion() {
	if (typeof window === "undefined") return;
	window.clearTimeout(refreshTimer);
	refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
}
var refreshTimer = 0;
var SPAN = {
	feature: "col-span-12 md:col-span-8",
	wide: "col-span-12 md:col-span-8",
	bleed: "col-span-12",
	portrait: "col-span-12 md:col-span-4",
	tall: "col-span-12 md:col-span-4",
	square: "col-span-12 md:col-span-4"
};
var ASPECT = {
	feature: "aspect-feature",
	wide: "aspect-wide",
	bleed: "aspect-bleed",
	portrait: "aspect-portrait",
	tall: "aspect-tall",
	square: "aspect-square"
};
function Gallery({ photos, filter, onFilter, favorites, onOpen, onToggle }) {
	const root = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current) return;
		gsapWithCSS.registerPlugin(ScrollTrigger);
		const context = gsapWithCSS.context(() => {
			gsapWithCSS.utils.toArray("[data-clip]").forEach((element) => {
				if (element.getBoundingClientRect().top < window.innerHeight * .92) return;
				gsapWithCSS.fromTo(element, { clipPath: "inset(12% 0% 12% 0%)" }, {
					clipPath: "inset(0% 0% 0% 0%)",
					duration: 1.05,
					ease: "power3.out",
					scrollTrigger: {
						trigger: element,
						start: "top 92%",
						once: true
					}
				});
			});
		}, root);
		refreshMotion();
		return () => context.revert();
	}, [filter]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "consegna",
		ref: root,
		className: "scroll-mt-20 px-5 py-20 md:px-10 md:py-28 lg:px-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-section leading-display font-light",
					children: "Consegna"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "pb-2 text-xs tracking-meta text-mist tabular-nums",
					children: [photos.length, " fotografie"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2",
				role: "toolbar",
				"aria-label": "Filtra la consegna",
				children: FILTERS.map((item) => {
					const active = item.id === filter;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": active,
						onClick: () => onFilter(item.id),
						className: cn("motion-press h-11 shrink-0 border px-4 text-xs tracking-meta uppercase", active ? "border-paper bg-paper text-ink" : "border-mist/25 text-mist hover:border-mist hover:text-paper"),
						children: item.label
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid grid-cols-12 gap-2 md:gap-3",
				children: photos.map((photo, index) => {
					const selected = favorites.includes(photo.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: cn("relative", SPAN[photo.frame]),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: ASPECT[photo.frame],
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-clip": true,
								onClick: () => onOpen(photo.id),
								className: "group absolute inset-0 overflow-hidden bg-anthracite text-left ring-paper ring-inset focus-visible:ring-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoImage, {
									photo,
									alt: `${photo.title}, ${photo.category}`,
									widths: [
										640,
										1100,
										1600
									],
									sizes: "(max-width: 768px) 100vw, 60vw",
									priority: index < 2,
									onLoad: refreshMotion,
									className: "frame-img absolute inset-0 size-full object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/80 to-transparent px-3 pt-12 pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs tracking-meta text-paper",
										children: photo.index
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-mist",
										children: photo.filename
									})]
								})]
							}),
							selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pointer-events-none absolute top-3 left-3 z-10 grid size-7 place-items-center bg-cobalt text-paper",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									size: 14,
									strokeWidth: 2.25,
									"aria-hidden": "true"
								})
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": selected,
								"aria-label": selected ? `Rimuovi ${photo.filename} dalla selezione` : `Aggiungi ${photo.filename} alla selezione`,
								onClick: () => onToggle(photo),
								className: cn("motion-press absolute top-2 right-2 z-10 grid size-11 place-items-center", selected ? "bg-cobalt text-paper" : "bg-ink/55 text-paper hover:bg-ink/75"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									size: 18,
									strokeWidth: 1.75,
									className: cn(selected && "heart-pop fill-current")
								}, selected ? "on" : "off")
							})
						]
					}, photo.id);
				})
			})
		]
	});
}
function Intro({ leaving, onEnter }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "intro-layer fixed inset-0 z-60 flex flex-col bg-ink px-5 py-6 md:px-10 md:py-8",
		"data-leaving": leaving ? "true" : "false",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { className: "text-2xl md:text-3xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-meta text-mist",
					children: PROJECT.payoff
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col justify-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rise text-xs tracking-meta text-mist",
						children: "Consegna privata"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "rise rise-1 font-display text-intro leading-display mt-5 font-light",
						children: [
							"Villa",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Aurea"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rise rise-2 mt-6 font-display text-2xl font-light italic text-paper md:text-3xl",
						children: ["per ", PROJECT.client]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rise rise-3 mt-3 text-sm text-mist",
						children: [
							PROJECT.shoot,
							" · ",
							PROJECT.location
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rise rise-4 mt-8 h-px w-12 bg-cobalt" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onEnter,
						className: "motion-press rise rise-5 mt-8 w-fit border border-paper px-6 py-4 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink",
						children: "Apri la consegna"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rise rise-6 max-w-sm text-sm leading-relaxed text-mist",
				children: "Non è una cartella di file. È la sequenza del progetto, pronta da guardare e scegliere."
			})
		]
	});
}
function Selection({ photos, onOpen, onRemove, onDownload }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "selezione",
		className: "scroll-mt-20 border-t border-mist/20 px-5 py-20 md:px-10 md:py-28 lg:px-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-6 md:flex-row md:items-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-meta text-mist",
					children: "La scelta del cliente"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display mt-3 text-5xl leading-none font-light md:text-6xl",
					children: "Selezione"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mist tabular-nums",
					children: photos.length === 0 ? "Nessuna fotografia" : `${photos.length} · ${formatSize(sumBytes(photos))}`
				})]
			}),
			photos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-10 max-w-md text-base leading-relaxed text-mist",
				children: "Segna un cuore sulle fotografie che vuoi tenere. La selezione si aggiorna subito e resta su questo dispositivo."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "no-scrollbar mt-10 flex gap-3 overflow-x-auto pb-2",
				children: photos.map((photo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "relative w-36 shrink-0 md:w-44",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpen(photo.id),
						className: "block w-full text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "relative block aspect-portrait overflow-hidden bg-anthracite",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoImage, {
									photo,
									alt: photo.title,
									widths: [320, 480],
									sizes: "176px",
									className: "absolute inset-0 size-full object-cover"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block text-xs tracking-meta text-mist",
								children: photo.index
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block truncate text-sm",
								children: photo.title
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Rimuovi ${photo.filename}`,
						onClick: () => onRemove(photo),
						className: "motion-press absolute top-2 right-2 grid size-11 place-items-center bg-ink/70 text-paper",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 16 })
					})]
				}, photo.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onDownload,
				disabled: photos.length === 0,
				className: "motion-press mt-8 h-12 border border-paper px-6 text-xs tracking-meta uppercase disabled:cursor-not-allowed disabled:border-mist/25 disabled:text-mist",
				children: "Scarica la selezione"
			})
		]
	});
}
function Topbar({ count, onGallery, onSelection, onDownload }) {
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const onScroll = () => setVisible(window.scrollY > window.innerHeight * .72);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: cn("fixed inset-x-0 top-0 z-30 border-b border-mist/20 bg-ink/85 backdrop-blur-md transition-transform duration-300", visible ? "translate-y-0" : "-translate-y-full"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-16 items-center justify-between gap-3 px-5 md:px-10 lg:px-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onGallery,
				className: "motion-press flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { className: "text-xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden font-display text-lg font-light italic text-mist sm:inline",
					children: PROJECT.name
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onSelection,
						className: "motion-press flex h-11 items-center gap-2 px-3 text-xs tracking-meta text-mist uppercase",
						children: ["Selezione", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid min-w-6 place-items-center bg-cobalt px-1.5 py-0.5 text-paper tabular-nums",
							children: count
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onDownload,
						"aria-label": "Scarica tutto",
						className: "motion-press grid size-11 place-items-center text-paper sm:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							size: 18,
							strokeWidth: 1.5
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onDownload,
						className: "motion-press hidden h-11 border border-paper px-4 text-xs tracking-meta text-paper uppercase hover:bg-paper hover:text-ink sm:inline-flex sm:items-center",
						children: "Scarica"
					})
				]
			})]
		})
	});
}
function Viewer({ photos, photo, selected, note, busy, keysEnabled, onClose, onPrev, onNext, onSelect, onJump, onNote, onDownload }) {
	const root = (0, import_react.useRef)(null);
	const index = photos.findIndex((item) => item.id === photo.id);
	const atStart = index <= 0;
	const atEnd = index >= photos.length - 1;
	const pointer = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const previous = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = previous;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		root.current?.querySelector("[data-close]")?.focus();
	}, []);
	(0, import_react.useEffect)(() => {
		const node = root.current;
		function onKey(event) {
			if (!keysEnabled) return;
			if (event.target instanceof HTMLTextAreaElement) {
				if (event.key === "Escape") onClose();
				return;
			}
			if (event.key === "Escape") onClose();
			if (event.key === "ArrowRight" && !atEnd) onNext();
			if (event.key === "ArrowLeft" && !atStart) onPrev();
			if (event.key.toLowerCase() === "f") onSelect(photo.id);
		}
		function trap(event) {
			if (event.key !== "Tab" || !node) return;
			const items = [...node.querySelectorAll("button, textarea")].filter((item) => !item.hasAttribute("disabled"));
			const first = items[0];
			const last = items[items.length - 1];
			if (!first || !last) return;
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
		window.addEventListener("keydown", onKey);
		node?.addEventListener("keydown", trap);
		return () => {
			window.removeEventListener("keydown", onKey);
			node?.removeEventListener("keydown", trap);
		};
	}, [
		atEnd,
		atStart,
		keysEnabled,
		onClose,
		onNext,
		onPrev,
		onSelect,
		photo.id
	]);
	(0, import_react.useEffect)(() => {
		document.getElementById(`thumb-${photo.id}`)?.scrollIntoView({
			inline: "center",
			block: "nearest",
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
		});
	}, [photo.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: root,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": photo.title,
		className: "fixed inset-0 z-50 flex flex-col bg-ink text-paper",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex h-16 shrink-0 items-center justify-between gap-3 px-3 md:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-close": true,
						onClick: onClose,
						className: "motion-press grid size-11 place-items-center text-paper",
						"aria-label": "Chiudi",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							size: 20,
							strokeWidth: 1.5
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm text-paper",
							children: photo.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs tracking-meta text-mist tabular-nums",
							children: [
								photo.index,
								" / ",
								String(photos.length).padStart(3, "0")
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onDownload(photo),
						disabled: busy,
						className: "motion-press grid size-11 place-items-center text-paper disabled:opacity-40",
						"aria-label": `Scarica ${photo.filename}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							size: 18,
							strokeWidth: 1.5
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col lg:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-0 flex-1 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-h-72 flex-1",
						onPointerDown: (event) => {
							pointer.current = event.clientX;
						},
						onPointerUp: (event) => {
							if (pointer.current == null) return;
							const delta = event.clientX - pointer.current;
							pointer.current = null;
							if (delta > 56 && !atStart) onPrev();
							if (delta < -56 && !atEnd) onNext();
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoImage, {
								photo,
								alt: photo.title,
								widths: [
									900,
									1600,
									2200
								],
								sizes: "(max-width: 1024px) 100vw, 70vw",
								priority: true,
								className: "viewer-still absolute inset-0 m-auto max-h-full max-w-full object-contain"
							}, photo.id),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onPrev,
								disabled: atStart,
								"aria-label": "Fotografia precedente",
								className: "motion-press absolute top-1/2 left-2 grid size-11 -translate-y-1/2 place-items-center bg-ink/50 text-paper disabled:opacity-25 md:left-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									size: 22,
									strokeWidth: 1.5
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onNext,
								disabled: atEnd,
								"aria-label": "Fotografia successiva",
								className: "motion-press absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center bg-ink/50 text-paper disabled:opacity-25 md:right-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									size: 22,
									strokeWidth: 1.5
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": selected,
							onClick: () => onSelect(photo.id),
							className: cn("motion-press inline-flex h-11 items-center gap-2 border px-4 text-xs tracking-meta uppercase", selected ? "border-cobalt bg-cobalt text-paper" : "border-mist/30 text-paper"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								size: 16,
								className: cn(selected && "heart-pop fill-current")
							}, selected ? "on" : "off"), selected ? "In selezione" : "Preferito"]
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "hidden min-h-0 w-80 shrink-0 flex-col overflow-y-auto border-l border-mist/20 px-6 py-6 lg:flex",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notes, {
						photo,
						note,
						onNote
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "border-t border-mist/20 px-5 py-3 lg:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer text-xs tracking-meta text-mist uppercase",
					children: "Note e informazioni"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notes, {
						photo,
						note,
						onNote
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "no-scrollbar flex h-20 shrink-0 items-center gap-2 overflow-x-auto border-t border-mist/20 px-3",
				children: photos.map((item) => {
					const current = item.id === photo.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						id: `thumb-${item.id}`,
						type: "button",
						"aria-current": current,
						"aria-label": `Apri ${item.filename}`,
						onClick: () => onJump(item.id),
						className: cn("relative h-14 w-12 shrink-0 overflow-hidden bg-anthracite", current ? "ring-2 ring-paper ring-inset" : "opacity-70 hover:opacity-100"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoImage, {
							photo: item,
							alt: "",
							widths: [180],
							sizes: "48px",
							className: "absolute inset-0 size-full object-cover"
						})
					}, item.id);
				})
			})
		]
	});
}
function Notes({ photo, note, onNote }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs tracking-meta text-mist",
			children: "Note su questa fotografia"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 font-display text-2xl leading-none font-light",
			children: photo.title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-mist",
			children: photo.note || "Nessuna nota dello studio, per ora."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
			className: "mt-6 space-y-2 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
					label: "File",
					value: photo.filename
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
					label: "Categoria",
					value: FILTERS.find((item) => item.id === photo.category)?.label ?? photo.category
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
					label: "Originale",
					value: `${photo.width} × ${photo.height}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
					label: "Peso",
					value: formatSize(photo.bytes)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
					label: "Camera",
					value: photo.camera
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			className: "mt-6 block text-xs tracking-meta text-mist uppercase",
			htmlFor: "client-note",
			children: "Nota del cliente"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			id: "client-note",
			value: note,
			onChange: (event) => onNote(photo.id, event.target.value),
			placeholder: "Scrivi una nota per lo studio",
			className: "mt-3 min-h-28 w-full resize-none border border-mist/25 bg-transparent px-3 py-3 text-sm leading-relaxed text-paper placeholder:text-mist/50"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-mist",
			children: "Resta su questo dispositivo."
		})
	] });
}
function Info({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-baseline justify-between gap-4 border-b border-mist/15 pb-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-mist",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "text-right",
			children: value
		})]
	});
}
var useSelection = create()(persist((set, get) => ({
	favorites: [],
	notes: {},
	toggleFavorite: (id) => {
		set({ favorites: get().favorites.includes(id) ? get().favorites.filter((item) => item !== id) : [...get().favorites, id] });
	},
	setNote: (id, note) => set({ notes: {
		...get().notes,
		[id]: note
	} })
}), {
	name: "doltre-villa-aurea",
	skipHydration: true
}));
function useHydrateSelection() {
	(0, import_react.useEffect)(() => {
		useSelection.persist.rehydrate();
	}, []);
}
function Experience() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MotionRoot, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExperienceBody, {}) });
}
function ExperienceBody() {
	useHydrateSelection();
	const favorites = useSelection((state) => state.favorites);
	const notes = useSelection((state) => state.notes);
	const toggleFavorite = useSelection((state) => state.toggleFavorite);
	const setNote = useSelection((state) => state.setNote);
	const scrollTo = useScrollTo();
	const [phase, setPhase] = (0, import_react.useState)("intro");
	const [filter, setFilter] = (0, import_react.useState)("tutte");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [scope, setScope] = (0, import_react.useState)("filter");
	const [archive, setArchive] = (0, import_react.useState)(null);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)("");
	const [busyId, setBusyId] = (0, import_react.useState)(null);
	const visible = (0, import_react.useMemo)(() => photosFor(filter), [filter]);
	const selectedPhotos = (0, import_react.useMemo)(() => PHOTOS.filter((photo) => favorites.includes(photo.id)), [favorites]);
	const viewerPhotos = scope === "selection" ? selectedPhotos : visible;
	const openPhoto = viewerPhotos.find((photo) => photo.id === openId) ?? null;
	const openIndex = openPhoto ? viewerPhotos.findIndex((photo) => photo.id === openPhoto.id) : -1;
	function enter() {
		setPhase("leaving");
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		window.setTimeout(() => setPhase("open"), reduce ? 0 : 520);
	}
	function showToast(message) {
		setToast(message);
		window.setTimeout(() => {
			setToast((current) => current === message ? null : current);
		}, 3200);
	}
	function toggle(photo) {
		const adding = !favorites.includes(photo.id);
		toggleFavorite(photo.id);
		setLive(adding ? `${photo.filename} aggiunta alla selezione` : `${photo.filename} rimossa dalla selezione`);
	}
	async function saveOne(photo) {
		setBusyId(photo.id);
		try {
			await downloadPhoto(photo);
			showToast(`${photo.filename} · scaricata`);
		} catch {
			showToast("Download non riuscito");
		} finally {
			setBusyId(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LenisPause, {
		paused: phase !== "open" || openPhoto !== null || archive !== null,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-ink text-paper",
			"data-entered": phase === "intro" ? "false" : "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "#consegna",
					className: "sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-80 focus:bg-paper focus:px-4 focus:py-3 focus:text-ink",
					children: "Vai alla consegna"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sr-only",
					"aria-live": "polite",
					children: live
				}),
				phase !== "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Intro, {
					leaving: phase === "leaving",
					onEnter: enter
				}) : null,
				phase === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Topbar, {
					count: selectedPhotos.length,
					onGallery: () => scrollTo("consegna"),
					onSelection: () => scrollTo("selezione"),
					onDownload: () => setArchive({
						photos: PHOTOS,
						filename: "Villa-Aurea.zip"
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cover, {
					favorites: selectedPhotos.length,
					onDownload: () => setArchive({
						photos: PHOTOS,
						filename: "Villa-Aurea.zip"
					}),
					onGallery: () => scrollTo("consegna"),
					onSelection: () => scrollTo("selezione")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gallery, {
					photos: visible,
					filter,
					onFilter: setFilter,
					favorites,
					onOpen: (id) => {
						setScope("filter");
						setOpenId(id);
					},
					onToggle: toggle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Selection, {
					photos: selectedPhotos,
					onOpen: (id) => {
						setScope("selection");
						setOpenId(id);
					},
					onRemove: toggle,
					onDownload: () => setArchive({
						photos: selectedPhotos,
						filename: "Villa-Aurea_selezione.zip"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Colophon, {}),
				openPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Viewer, {
					photos: viewerPhotos,
					photo: openPhoto,
					selected: favorites.includes(openPhoto.id),
					note: notes[openPhoto.id] ?? "",
					busy: busyId === openPhoto.id,
					keysEnabled: archive === null,
					onClose: () => setOpenId(null),
					onPrev: () => {
						const previous = viewerPhotos[openIndex - 1];
						if (previous) setOpenId(previous.id);
					},
					onNext: () => {
						const next = viewerPhotos[openIndex + 1];
						if (next) setOpenId(next.id);
					},
					onJump: setOpenId,
					onSelect: (id) => {
						const photo = PHOTOS.find((item) => item.id === id);
						if (photo) toggle(photo);
					},
					onNote: setNote,
					onDownload: (photo) => void saveOne(photo)
				}) : null,
				archive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DownloadDialog, {
					photos: archive.photos,
					filename: archive.filename,
					onClose: () => setArchive(null),
					onDone: showToast
				}) : null,
				toast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "status",
					className: "fixed bottom-6 left-1/2 z-80 -translate-x-1/2 border border-mist/25 bg-anthracite px-4 py-3 text-sm text-paper",
					children: toast
				}) : null
			]
		})
	});
}
function LenisPause({ paused, children }) {
	const lenis = useLenis();
	(0, import_react.useEffect)(() => {
		if (!lenis) return;
		if (paused) lenis.stop();
		else lenis.start();
	}, [lenis, paused]);
	return children;
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Experience, {});
}
export { Home as component };
