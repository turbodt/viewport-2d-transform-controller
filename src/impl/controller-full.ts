import { Controller } from "../controller";
import { makeTwoTouchesTransformController } from "./controller-two-touches";
import { makeMouseWheelTransformController } from "./controller-mouse-wheel";
import { makeComposedTransformController } from "./controller-composer";


export function makeViewport2DTransformController(
    element: HTMLElement
): Controller {
    const controllers = [
        makeMouseWheelTransformController,
        makeTwoTouchesTransformController,
    ].map(factory => factory(element));

    return makeComposedTransformController(controllers);
}
