import * as T from "three";
import { useCallback, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTrip } from "./navigation";

export type Mode = "orbit" | "cockpit";
export type Controls = { mode: Mode; change: (mode: Mode) => void };
import { sound } from "./telemetry";

export function usePilot(
	{ mode, change }: Controls,
	still: boolean,
	ship: T.Group,
	docks: T.Mesh[],
	planets: { body: T.Group }[],
) {
	const invalidate = useThree((state) => state.invalidate);
	const camera = useThree((state) => state.camera);
	const el = useThree((s) => s.gl.domElement);
	const s = useRef({
		x: 0,
		y: 0,
		zoom: 0,
		yaw: 0,
		pitch: 0,
		z: 0,
		hover: "",
	});
	const ray = useRef(new T.Raycaster());
	const axes = useRef({
		up: new T.Vector3(0, 1, 0),
		right: new T.Vector3(),
		rotation: new T.Quaternion(),
	});
	const identify = useCallback(
		(room: number) => {
			const dock = docks[room];
			const targets: T.Object3D[] = [planets[room + 1].body.children[0]];
			if (dock) targets.push(dock);
			if (ship.visible)
				targets.push(...ship.children.filter((o) => o instanceof T.Mesh));
			const hit = ray.current.intersectObjects(targets, false)[0]?.object;
			const name =
				hit === dock && dock
					? "Station"
					: hit?.parent === ship
						? "Ship"
						: hit
							? "Planet"
							: "Space";
			return name;
		},
		[docks, ship, planets],
	);
	useEffect(() => {
		const v = s.current;
		v.x = v.y = v.zoom = 0;
		let previousX = 0,
			previousY = 0,
			startX = 0,
			startY = 0,
			drag = false,
			moved = false;
		const hint = document.getElementById("scan");
		const touches = new Map<number, PointerEvent>();
		function span() {
			const [a, b] = touches.values();
			return Math.max(
				12,
				Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
			);
		}
		function zoomBy(amount: number) {
			v.zoom = T.MathUtils.clamp(v.zoom + amount, -0.4, 0.85);
			invalidate();
		}
		function reset() {
			touches.clear();
			invalidate();
			drag = false;
			el.style.cursor = "grab";
			if (hint) hint.hidden = true;
			v.hover = "";
		}
		function down(e: PointerEvent) {
			if (useTrip.getState().intro) return;
			if (e.pointerType === "touch") {
				touches.set(e.pointerId, e);
				el.setPointerCapture(e.pointerId);
				if (touches.size > 1) {
					// Suppress picking until all fingers have lifted.
					drag = false;
					if (hint) hint.hidden = true;
					return;
				}
			}
			if (!e.isPrimary) return;
			previousX = startX = e.clientX;
			previousY = startY = e.clientY;
			drag = true;
			moved = false;
			el.setPointerCapture(e.pointerId);
		}
		function move(e: PointerEvent) {
			if (e.pointerType === "touch") {
				if (!touches.has(e.pointerId)) return;
				if (touches.size === 2) {
					const before = span();
					touches.set(e.pointerId, e);
					zoomBy(Math.log(span() / before));
					return;
				}
				touches.set(e.pointerId, e);
				if (!drag || touches.size > 1) return;
			}
			if (!e.isPrimary) return;
			invalidate();
			if (drag) {
				if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6)
					moved = true;
				if (moved) {
					const limit = mode === "orbit" ? 0.83 : Math.PI;
					v.x = T.MathUtils.clamp(
						v.x + (e.clientX - previousX) * 0.00155,
						-limit,
						limit,
					);
					v.y = T.MathUtils.clamp(
						v.y + (e.clientY - previousY) * 0.0012,
						mode === "orbit" ? -0.38 : -0.74,
						mode === "orbit" ? 0.38 : 0.74,
					);
				}
				previousX = e.clientX;
				previousY = e.clientY;
				el.style.cursor = "grabbing";
				if (hint) hint.hidden = true;
				return;
			}
			if (!hint || useTrip.getState().intro) return;
			hint.hidden = false;
			hint.style.left = Math.min(innerWidth - 190, e.clientX + 16) + "px";
			hint.style.top = Math.min(innerHeight - 56, e.clientY + 18) + "px";
		}
		function up(e: PointerEvent) {
			touches.delete(e.pointerId);
			if (!e.isPrimary) return;
			invalidate();
			if (!drag) return;
			drag = false;
			if (moved || useTrip.getState().intro) return;
			const rect = el.getBoundingClientRect();
			ray.current.setFromCamera(
				new T.Vector2(
					(2 * (e.clientX - rect.left)) / rect.width - 1,
					1 - (2 * (e.clientY - rect.top)) / rect.height,
				),
				camera,
			);
			const hit = identify(useTrip.getState().room);
			if (mode === "orbit" && hit === "Ship") change("cockpit");
			else if (hit === "Planet" || hit === "Station")
				v.zoom = v.zoom ? 0 : 0.48;
		}
		function wheel(e: WheelEvent) {
			e.preventDefault();
			zoomBy(-e.deltaY * 0.0007);
		}
		function center() {
			invalidate();
			v.x = v.y = v.zoom = 0;
		}
		// Reset both target and interpolated offsets on every destination change.
		const unsubscribe = useTrip.subscribe((next, previous) => {
			if (next.room === previous.room) return;
			reset();
			center();
			v.yaw = v.pitch = v.z = 0;
		});
		window.addEventListener("recenter", center);
		el.style.touchAction = "none";
		el.addEventListener("pointerdown", down);
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointerleave", reset);
		el.addEventListener("pointercancel", reset);
		el.addEventListener("wheel", wheel, { passive: false });
		return () => {
			reset();
			unsubscribe();
			window.removeEventListener("recenter", center);
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointerleave", reset);
			el.removeEventListener("pointercancel", reset);
			el.removeEventListener("wheel", wheel);
		};
	}, [el, mode, change, invalidate, camera, identify]);
	useFrame(({ camera, pointer }, dt) => {
		if (!(camera instanceof T.PerspectiveCamera)) return;
		const { room, intro } = useTrip.getState(),
			v = s.current;
		const damp = (a: number, b: number) =>
			still ? b : T.MathUtils.damp(a, b, 7, dt);
		if (intro) v.x = v.y = v.zoom = 0;
		v.yaw = damp(v.yaw, v.x);
		v.pitch = damp(v.pitch, v.y);
		v.z = damp(v.z, v.zoom);
		const dock = docks[room];
		ship.visible = mode === "orbit";
		if (mode !== "orbit") {
			const target = dock?.position ?? planets[0].body.position;
			camera.position.copy(ship.position);
			camera.position.y += 0.21;
			camera.lookAt(target);
		}
		const pivot = ship.position;
		const { up, right, rotation } = axes.current;
		if (mode === "orbit") {
			camera.position.sub(pivot).applyAxisAngle(up, v.yaw).add(pivot);
			camera.quaternion.premultiply(rotation.setFromAxisAngle(up, v.yaw));
			// Rotate the camera position with its aim so the ship stays in frame.
			right.set(1, 0, 0).applyQuaternion(camera.quaternion);
			camera.position
				.sub(pivot)
				.applyAxisAngle(right, v.pitch)
				.multiplyScalar(1 - v.z * 0.28)
				.add(pivot);
			camera.rotateX(v.pitch);
		} else {
			camera.rotateY(v.yaw);
			camera.rotateX(v.pitch);

			camera.fov *= 1 - v.z * 0.34;
			// Relative to the station sightline. Update only when a displayed degree
			// changes, without scheduling a React render on every camera frame.
			const readout = document.getElementById("orientation");
			if (readout) {
				const degrees = (angle: number) =>
					Math.round(T.MathUtils.radToDeg(angle));
				const text =
					"YAW " +
					degrees(v.yaw) +
					"\u00b0   PITCH " +
					degrees(v.pitch) +
					"\u00b0   FOV " +
					Math.round(camera.fov) +
					"\u00b0";
				if (readout.textContent !== text) readout.textContent = text;
			}
		}
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld();
		const hint = document.getElementById("scan");
		if (hint && !hint.hidden && !intro) {
			ray.current.setFromCamera(pointer, camera);
			const name = identify(room);
			if (v.hover !== name) {
				v.hover = name;
				hint.textContent = {
					Ship: "Enter cockpit",
					Station: "Zoom station",
					Planet: "Zoom · Drag to orbit",
					Space: "Drag to look around",
				}[name];
				el.style.cursor = name !== "Space" ? "pointer" : "grab";
			}
		}
		const active = hint && !hint.hidden && !intro ? v.hover : "";
		for (const mesh of [...docks, ...ship.children]) {
			if (
				mesh instanceof T.Mesh &&
				mesh.material instanceof T.MeshStandardMaterial
			) {
				const selected =
					mesh === dock
						? active === "Station"
						: mesh.parent === ship && active === "Ship";
				if (mesh.material.emissive.getHex() === 0)
					mesh.material.emissiveIntensity = 0;
				mesh.material.emissive.setHex(0x55caff);
				mesh.material.emissiveIntensity = damp(
					mesh.material.emissiveIntensity,
					selected ? 0.28 : 0,
				);
			}
		}
		sound.pan = pointer.x * 0.72;

		sound.signal = room;
	}, 0);
}
