import * as T from "three";
import { useEffect, useRef } from "react";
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
		function reset() {
			drag = false;
			el.style.cursor = "grab";
			if (hint) hint.hidden = true;
			v.hover = "";
		}
		function down(e: PointerEvent) {
			if (useTrip.getState().intro) return;
			previousX = startX = e.clientX;
			previousY = startY = e.clientY;
			drag = true;
			moved = false;
			el.setPointerCapture(e.pointerId);
		}
		function move(e: PointerEvent) {
			if (drag) {
				if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6)
					moved = true;
				if (moved) {
					v.x += (e.clientX - previousX) * 0.00155;
					v.y = T.MathUtils.clamp(
						v.y + (e.clientY - previousY) * 0.0012,
						-0.74,
						0.74,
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
		function up() {
			if (!drag) return;
			drag = false;
			if (!moved && mode === "orbit" && v.hover === "Ship") change("cockpit");
			else if (!moved && (v.hover === "Planet" || v.hover === "Station"))
				v.zoom = v.zoom ? 0 : 0.48;
		}
		function wheel(e: WheelEvent) {
			e.preventDefault();
			v.zoom = T.MathUtils.clamp(v.zoom - e.deltaY * 0.0007, -0.4, 0.85);
		}
		function center() {
			v.x = v.y = v.zoom = 0;
		}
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
			window.removeEventListener("recenter", center);
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointerleave", reset);
			el.removeEventListener("pointercancel", reset);
			el.removeEventListener("wheel", wheel);
		};
	}, [el, mode, change]);
	const ray = useRef(new T.Raycaster());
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
		const pivot = ship.position.clone();
		if (mode === "orbit") {
			camera.position
				.sub(pivot)
				.applyAxisAngle(new T.Vector3(0, 1, 0), v.yaw)
				.add(pivot);
			camera.quaternion.premultiply(
				new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), v.yaw),
			);
		} else camera.rotateY(v.yaw);
		camera.rotateX(v.pitch);
		camera.fov *= 1 - v.z * 0.34;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld();
		const hint = document.getElementById("scan");
		if (hint && !hint.hidden && !intro) {
			ray.current.setFromCamera(pointer, camera);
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
			if (v.hover !== name) {
				v.hover = name;
				hint.textContent = {
					Ship: "Enter cockpit",
					Station: "Zoom station",
					Planet: "Zoom · Drag to orbit",
					Space: "Drag to look around",
				}[name];
				el.style.cursor = hit ? "pointer" : "grab";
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
