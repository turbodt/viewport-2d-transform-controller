import {
    makeEventChanged,
    makeEventSuccess,
    TypedEventTargetImpl,
} from "./events";
import { Controller } from "../controller";


class Impl extends TypedEventTargetImpl implements Controller {
    public enabled: boolean;
    private element: HTMLElement;
    private activePointers = new Map<number, PointerEvent>();
    private prevPinch?: {
        distance: number;
        center: { x: number; y: number };
    };
    private transform: DOMMatrix;

    public constructor(element: HTMLElement) {
        super();
        this.enabled = true;
        this.element = element;
        this.element.style.touchAction = "none";
        this.transform = new DOMMatrix();
        this.bindEvents();
    }

    public dispose(): void {
        this.element.removeEventListener("pointerdown", this.onPointerDown);
        this.element.removeEventListener("pointermove", this.onPointerMove);
        this.element.removeEventListener("pointerup", this.onPointerUp);
        this.element.removeEventListener("pointercancel", this.onPointerCancel);
    };

    private bindEvents() {
        this.element.addEventListener("pointerdown", this.onPointerDown);
        this.element.addEventListener("pointermove", this.onPointerMove);
        this.element.addEventListener("pointerup", this.onPointerUp);
        this.element.addEventListener("pointercancel", this.onPointerCancel);
    }

    private onPointerDown = (ev: PointerEvent) => {
        if (ev.pointerType != "touch") {
            return;
        }
        this.element.setPointerCapture(ev.pointerId);
        this.activePointers.set(ev.pointerId, ev);
    };

    private onPointerMove = (ev: PointerEvent) => {
        if (!this.activePointers.has(ev.pointerId)) {
            return;
        }
        this.activePointers.set(ev.pointerId, ev);

        const pointers = Array.from(this.activePointers.values());
        if (pointers.length !== 2) {
            return;
        }
        ev.preventDefault();
        this.handlePinchZoom(pointers[0], pointers[1]);

        if (!this.enabled) {
            return;
        }

        const changeEvent = makeEventChanged(this.transform);
        this.dispatchEvent(changeEvent);
    };

    private onPointerUp = (ev: PointerEvent) => {
        this.activePointers.delete(ev.pointerId);
        if (this.activePointers.size < 2) {
            this.prevPinch = undefined;
        }

        if (this.enabled) {
            const event = makeEventSuccess(this.transform);
            this.dispatchEvent(event);
        }

        this.clearTransform();
    };

    private onPointerCancel = (ev: PointerEvent) => {
        this.activePointers.delete(ev.pointerId);
        if (this.activePointers.size < 2) {
            this.prevPinch = undefined;
        }
        this.clearTransform();

        if (!this.enabled) {
            return;
        }

        const event = makeEventChanged(this.transform);
        this.dispatchEvent(event);
    };

    private handlePinchZoom(p1: PointerEvent, p2: PointerEvent) {
        const rect = this.element.getBoundingClientRect();
        const p1x = p1.clientX - rect.left;
        const p1y = p1.clientY - rect.top;
        const p2x = p2.clientX - rect.left;
        const p2y = p2.clientY - rect.top;

        const dx = p2x - p1x;
        const dy = p2y - p1y;
        const dist = Math.hypot(dx, dy);
        const cx = (p1x + p2x) / 2;
        const cy = (p1y + p2y) / 2;

        if (!this.prevPinch) {
            this.prevPinch = { distance: dist, center: { x: cx, y: cy } };
            return;
        }

        const scale = dist / this.prevPinch.distance;

        this.transform.a = scale;
        this.transform.b = 0;
        this.transform.c = 0;
        this.transform.d = scale;
        this.transform.e = cx - scale*this.prevPinch.center.x;
        this.transform.f = cy - scale*this.prevPinch.center.y;
    }

    private clearTransform(): void {
        this.transform.a = 1;
        this.transform.b = 0;
        this.transform.c = 0;
        this.transform.d = 1;
        this.transform.e = 0;
        this.transform.f = 0;
    }
};


export function makeTwoTouchesTransformController(
    element: HTMLElement
): Controller {
    return new Impl(element);
}
