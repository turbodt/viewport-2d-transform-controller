import { Controller } from "../controller";
import { makeTwoTouchesTransformController } from "./controller-two-touches";
import { makeMouseWheelTransformController } from "./controller-mouse-wheel";
import { makeComposedTransformController } from "./controller-composer";
import { makeMouseDragTransformController } from "./controller-mouse-drag";


export function makeViewport2DTransformController(
    element: HTMLElement,
    initialTransformation: DOMMatrix,
): Controller {
    const controllers = [
        makeMouseWheelTransformController,
        makeTwoTouchesTransformController,
        makeMouseDragTransformController,
    ].map(factory => factory(element, initialTransformation));

    return makeComposedTransformController(controllers);
}
