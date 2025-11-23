import { Controller } from "../controller";
import { ControllerBaseImpl } from "./controller-base";


class Impl extends ControllerBaseImpl implements Controller {
    private element: HTMLElement;
    private activePointers = new Map<number, PointerEvent>();
    private prevPinch?: {
        distance: number;
        center: { x: number; y: number };
    };
    private tmpTransform: DOMMatrix;
    private savedTransform: DOMMatrix;
    private clientRect: DOMRectReadOnly;

    public constructor(
        element: HTMLElement,
        initialTransformation: DOMMatrix,
    ) {
        super();
        this.element = element;
        this.element.style.touchAction = "none";
        this.tmpTransform = new DOMMatrix();
        this.savedTransform = initialTransformation;
        this.clientRect = new DOMRect();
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

    private onPointerDown = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerType != "touch") {
            return;
        }
        if (this.activePointers.size >= 2) {
            return;
        }
        this.clientRect = this.element.getBoundingClientRect();
        pointerEvent.preventDefault();
        this.element.setPointerCapture(pointerEvent.pointerId);
        this.activePointers.set(pointerEvent.pointerId, pointerEvent);
    };


    private onPointerMove = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerType != "touch") {
            return;
        }
        if (!this.activePointers.has(pointerEvent.pointerId)) {
            return;
        }
        this.activePointers.set(pointerEvent.pointerId, pointerEvent);

        const pointers = Array.from(this.activePointers.values());
        if (pointers.length !== 2) {
            return;
        }
        pointerEvent.preventDefault();
        this.handlePinchZoom(pointers[0], pointers[1]);

        this.dispatchTransform(this.tmpTransform);
    };


    private onPointerUp = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerType != "touch") {
            return;
        }
        this.activePointers.delete(pointerEvent.pointerId);
        this.element.releasePointerCapture(pointerEvent.pointerId);

        if (this.activePointers.size < 2) {
            this.prevPinch = undefined;
        }

        this.saveTransform();

        this.dispatchTransform(this.savedTransform);
    };

    private onPointerCancel = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerType != "touch") {
            return;
        }
        this.activePointers.delete(pointerEvent.pointerId);
        this.element.releasePointerCapture(pointerEvent.pointerId);
        if (this.activePointers.size < 2) {
            this.prevPinch = undefined;
        }

        this.dispatchTransform(this.savedTransform);
    };

    private handlePinchZoom(p1: PointerEvent, p2: PointerEvent) {
        const p1x = p1.clientX - this.clientRect.left;
        const p1y = p1.clientY - this.clientRect.top;
        const p2x = p2.clientX - this.clientRect.left;
        const p2y = p2.clientY - this.clientRect.top;

        const dx = p2x - p1x;
        const dy = p2y - p1y;
        const distance = Math.hypot(dx, dy);
        const cx = (p1x + p2x) / 2;
        const cy = (p1y + p2y) / 2;

        if (!this.prevPinch) {
            this.prevPinch = { distance, center: { x: cx, y: cy } };
            return;
        }

        const scale = distance / this.prevPinch.distance;

        this.tmpTransform.a = scale;
        this.tmpTransform.b = 0;
        this.tmpTransform.c = 0;
        this.tmpTransform.d = scale;
        this.tmpTransform.e = cx - scale*this.prevPinch.center.x;
        this.tmpTransform.f = cy - scale*this.prevPinch.center.y;

        this.tmpTransform.multiplySelf(this.savedTransform);
    }

    private saveTransform(): void {
        this.savedTransform.a = this.tmpTransform.a;
        this.savedTransform.b = this.tmpTransform.b;
        this.savedTransform.c = this.tmpTransform.c;
        this.savedTransform.d = this.tmpTransform.d;
        this.savedTransform.e = this.tmpTransform.e;
        this.savedTransform.f = this.tmpTransform.f;
    }
};


export function makeTwoTouchesTransformController(
    element: HTMLElement,
    initialTransformation: DOMMatrix,
): Controller {
    return new Impl(element, initialTransformation);
}
