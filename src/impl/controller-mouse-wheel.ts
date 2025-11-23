import { Controller } from "../controller";
import { ControllerBaseImpl } from "./controller-base";


class Impl extends ControllerBaseImpl implements Controller {
    private element: HTMLElement;
    protected transform: DOMMatrix;

    public constructor(
        element: HTMLElement,
        initialTransformation: DOMMatrix,
    ) {
        super();
        this.enabled = true;
        this.element = element;
        this.transform = initialTransformation;
        this.bindEvents();
    }

    public dispose(): void {
        this.element.removeEventListener("wheel", this.onWheel);
    };

    private bindEvents() {
        this.element
            .addEventListener("wheel", this.onWheel, { passive: false });
    }

    private onWheel = (wheelEvent: WheelEvent) => {
        wheelEvent.preventDefault();
        const rect = this.element.getBoundingClientRect();
        const x = wheelEvent.clientX - rect.left;
        const y = wheelEvent.clientY - rect.top;
        const scaleInv = wheelEvent.deltaY < 0 ? 1.1 : 0.9;

        const M = new DOMMatrix();
        M.a = scaleInv;
        M.b = 0;
        M.c = 0;
        M.d = scaleInv;
        M.e = (1-scaleInv)*x;
        M.f = (1-scaleInv)*y;
        this.transform.preMultiplySelf(M);

        this.dispatchTransform(this.transform);
    };
};


export function makeMouseWheelTransformController(
    element: HTMLElement,
    initialTransformation: DOMMatrix,
): Controller {
    return new Impl(element, initialTransformation);
}
