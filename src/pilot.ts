import * as T from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTrip } from "./navigation";

export type Mode = "orbit" | "cockpit" | "dock";
export type Controls = { mode: Mode; change: (mode: Mode) => void };
import { sound } from "./telemetry";

export function pilot() {
	const frame = new T.Group();
	const ring = new T.Mesh(
		new T.TorusGeometry(1.14, 0.062, 10, 64),
		new T.MeshStandardMaterial({ color: 0x39465a, metalness: 0.68 }),
	);
	frame.add(ring);
	for (let i = 0; i < 24; i++) {
		const a = (i * Math.PI) / 12;
		const light = new T.Mesh(
			new T.BoxGeometry(0.035, 0.125, 0.045),
			new T.MeshBasicMaterial({ color: i % 6 ? 0xff7744 : 0x9bffff }),
		);
		light.position.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.06);
		light.rotation.z = a;
		frame.add(light);
	}
	const steel = new T.MeshStandardMaterial({
		color: 0x738399,
		metalness: 0.48,
		roughness: 0.44,
	});
	for (let i = 0; i < 8; i++) {
		const a = (i * Math.PI) / 4;
		const strut = new T.Mesh(new T.BoxGeometry(0.08, 0.105, 4.86), steel);
		strut.position.set(0.96 * Math.cos(a), 0.96 * Math.sin(a), -2.45);
		frame.add(strut);
	}
	for (const depth of [-0.13, -0.5, -1.7, -3.2, -4.4]) {
		const rib = new T.Mesh(new T.TorusGeometry(0.96, 0.07, 8, 48), steel);
		rib.position.z = depth;
		frame.add(rib);
	}
	const door = new T.Mesh(new T.CylinderGeometry(0.94, 0.94, 0.12, 16), steel);
	door.rotation.x = Math.PI / 2;
	door.position.z = -0.62;
	frame.add(door);
	for (const r of [0.48, 0.74]) {
		const seal = new T.Mesh(
			new T.TorusGeometry(r, 0.026, 6, 48),
			new T.MeshBasicMaterial({ color: 0x88e9ff }),
		);
		seal.position.z = -0.54;
		frame.add(seal);
	}
	return frame;
}

export function usePilot(
	{ mode, change }: Controls,
	still: boolean,
	ship: T.Group,
	docks: T.Mesh[],
	planets: { body: T.Group }[],
	collar: T.Group,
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
		dock: 0,
	});
	useEffect(() => {
		const v = s.current;
		v.x = v.y = v.zoom = 0;
		let startX = 0,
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
			if (mode === "dock" || useTrip.getState().intro) return;
			startX = e.clientX;
			startY = e.clientY;
			drag = true;
			moved = false;
			el.setPointerCapture(e.pointerId);
		}
		function move(e: PointerEvent) {
			if (drag) {
				if (Math.hypot(e.clientX - startX, e.clientY - startY) > 3)
					moved = true;
				if (moved) {
					v.x += e.movementX * 0.006;
					v.y = T.MathUtils.clamp(v.y + e.movementY * 0.004, -0.74, 0.74);
				}
				el.style.cursor = "grabbing";
				if (hint) hint.hidden = true;
				return;
			}
			if (!hint || mode === "dock" || useTrip.getState().intro) return;
			hint.hidden = false;
			hint.style.left = Math.min(innerWidth - 190, e.clientX + 16) + "px";
			hint.style.top = Math.min(innerHeight - 56, e.clientY + 18) + "px";
		}
		function up() {
			if (!drag) return;
			drag = false;
			if (!moved && mode === "orbit" && v.hover === "Ship") change("cockpit");
			else if (!moved && v.hover === "Station") change("dock");
			else if (!moved) v.zoom = v.zoom ? 0 : 1;
		}
		function wheel(e: WheelEvent) {
			e.preventDefault();
			v.zoom = T.MathUtils.clamp(v.zoom - e.deltaY * 0.0015, -0.48, 1.4);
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
		collar.visible = !!dock;
		if (dock) {
			collar.position.copy(dock.position);
			collar.position.z += 2.98 * dock.scale.x;
			collar.scale.setScalar(0.58 * dock.scale.x);
		}
		ship.visible = mode === "orbit";
		if (mode !== "orbit") {
			const target = dock?.position ?? planets[0].body.position;
			camera.position.copy(ship.position);
			camera.position.y += 0.21;
			camera.lookAt(target);
			if (mode === "dock" && dock) {
				v.dock = still ? 1 : Math.min(1, v.dock + Math.min(dt, 0.1) / 3.7);
				const u = T.MathUtils.smootherstep(v.dock, 0, 0.58);
				camera.position.lerp(
					collar.position.clone().add(new T.Vector3(0, 0, 3.4)),
					u,
				);
				camera.position.z -=
					(3.4 - (2.12 * dock.scale.x) / Math.min(1, camera.aspect + 0.22)) *
					T.MathUtils.smootherstep(v.dock, 0.55, 1);
				camera.lookAt(dock.position);
				if (v.dock === 1) {
					const label = document.getElementById("lock");
					if (label) label.textContent = "Docked · Seal verified";
				}
			}
		}
		if (mode !== "dock") {
			v.dock = 0;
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
		}
		camera.updateMatrixWorld();
		const hint = document.getElementById("scan");
		if (hint && !hint.hidden && !intro) {
			ray.current.setFromCamera(pointer, camera);
			const targets: T.Object3D[] = [planets[room + 1].body.children[0]];
			if (dock) targets.push(dock, ...collar.children);
			if (ship.visible)
				targets.push(...ship.children.filter((o) => o instanceof T.Mesh));
			const hit = ray.current.intersectObjects(targets, false)[0]?.object;
			const name =
				(hit === dock || hit?.parent === collar) && dock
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
					Station: "Dock at station",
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
		sound.power = intro ? 0.85 : mode === "dock" && v.dock < 1 ? 0.42 : 0.09;
		sound.signal = room;
	}, 0);
}
