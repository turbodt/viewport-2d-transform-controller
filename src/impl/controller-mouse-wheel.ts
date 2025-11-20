import {
    TypedEventTargetImpl,
    makeEventSuccess,
} from "./events";
import { Controller } from "../controller";


class Impl extends TypedEventTargetImpl implements Controller {
    private element: HTMLElement;
    public enabled: boolean;

    public constructor(element: HTMLElement) {
        super();
        this.enabled = true;
        this.element = element;
        this.bindEvents();
    }

    public dispose(): void {
        this.element.removeEventListener("wheel", this.onWheel);
    };

    private bindEvents() {
        this.element
            .addEventListener("wheel", this.onWheel, { passive: false });
    }

    private onWheel = (event: WheelEvent) => {
        event.preventDefault();
        const rect = this.element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const scaleInv = event.deltaY < 0 ? 1.1 : 0.9;

        const transform = new DOMMatrix();
        transform.a = scaleInv;
        transform.d = scaleInv;
        transform.e = (1-scaleInv)*x;
        transform.f = (1-scaleInv)*y;

        if (!this.enabled) {
            return;
        }

        const changeEvent = makeEventSuccess(transform);
        this.dispatchEvent(changeEvent);
    };

};


export function makeMouseWheelTransformController(
    element: HTMLElement
): Controller {
    return new Impl(element);
}
