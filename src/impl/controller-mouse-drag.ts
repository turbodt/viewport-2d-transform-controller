import { Controller } from "../controller";
import { ControllerBaseImpl } from "./controller-base";


class Impl extends ControllerBaseImpl implements Controller {
    private element: HTMLElement;
    private activePointerId: number | null;
    private activePointerStartCoords: DOMPoint;
    private activePointerCurrCoords: DOMPoint;
    private clientRect: DOMRectReadOnly;
    private tmpTransform: DOMMatrix;
    private savedTransform: DOMMatrix;

    public constructor(
        element: HTMLElement,
        initialTransformation: DOMMatrix,
    ) {
        super();
        this.element = element;
        this.activePointerId = null;
        this.activePointerStartCoords = new DOMPoint();
        this.activePointerCurrCoords = new DOMPoint();
        this.clientRect = new DOMRect();
        this.element.style.touchAction = "none";
        this.tmpTransform = new DOMMatrix();
        this.savedTransform = initialTransformation;
        this.bindEvents();
    }

    public dispose(): void {
        this.element.removeEventListener("pointerdown", this.onPointerDown);
        this.element.removeEventListener("pointermove", this.onPointerMove);
        this.element.removeEventListener("pointerup", this.onPointerUp);
        this.element.removeEventListener("pointercancel", this.onPointerCancel);

        this.activePointerId = null;
    };

    private bindEvents() {
        this.element.addEventListener("pointerdown", this.onPointerDown);
        this.element.addEventListener("pointermove", this.onPointerMove);
        this.element.addEventListener("pointerup", this.onPointerUp);
        this.element.addEventListener("pointercancel", this.onPointerCancel);
    }

    private onPointerDown = (pointerEvent: PointerEvent) => {
        if (this.activePointerId !== null) {
            return;
        }
        if (pointerEvent.pointerType === "touch") {
            return;
        }
        this.trackPointer(pointerEvent);
    };


    private onPointerMove = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerId !== this.activePointerId) {
            return;
        }
        this.handleTranslation(pointerEvent);

        this.dispatchTransform(this.tmpTransform);
    };


    private onPointerUp = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerId !== this.activePointerId) {
            return;
        }
        this.untrackPointer();

        this.saveTransform();

        this.dispatchTransform(this.savedTransform);
    };

    private onPointerCancel = (pointerEvent: PointerEvent) => {
        if (pointerEvent.pointerId !== this.activePointerId) {
            return;
        }
        this.untrackPointer();

        this.dispatchTransform(this.savedTransform);
    };

    private handleTranslation(pointerEvent: PointerEvent) {
        this.activePointerCurrCoords.x =
            pointerEvent.clientX - this.clientRect.left;
        this.activePointerCurrCoords.y =
            pointerEvent.clientY - this.clientRect.top;

        this.tmpTransform.a = 1;
        this.tmpTransform.b = 0;
        this.tmpTransform.c = 0;
        this.tmpTransform.d = 1;
        this.tmpTransform.e = this.activePointerCurrCoords.x - this.activePointerStartCoords.x;
        this.tmpTransform.f = this.activePointerCurrCoords.y - this.activePointerStartCoords.y;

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

    private trackPointer(pointerEvent: PointerEvent): void {
        this.activePointerId = pointerEvent.pointerId;
        this.element.setPointerCapture(this.activePointerId);

        this.clientRect = this.element.getBoundingClientRect();

        this.activePointerStartCoords.x =
            pointerEvent.clientX - this.clientRect.left;
        this.activePointerStartCoords.y =
            pointerEvent.clientY - this.clientRect.top;
    }

    private untrackPointer(): void {
        if (this.activePointerId === null) {
            return;
        }
        this.element.releasePointerCapture(this.activePointerId);
        this.activePointerId = null;
    }

};


export function makeMouseDragTransformController(
    element: HTMLElement,
    initialTransformation: DOMMatrix,
): Controller {
    return new Impl(element, initialTransformation);
}
