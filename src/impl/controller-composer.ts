import {
    cloneEvent,
    makeEventChanged,
    makeEventSuccess,
    TypedEventTargetImpl,
} from "./events";
import { Controller } from "../controller";
import { EventTypeNames, Viewport2DEvent } from "../events";


class Impl extends TypedEventTargetImpl implements Controller {
    private controllers: Set<Controller>;
    private dispatcher: any;

    public constructor(controllers: Iterable<Controller>) {
        super();
        this.dispatcher = this.customDispatchEvent.bind(this);

        this.controllers = new Set();
        Array
            .from(controllers)
            .forEach(this.controllers.add.bind(this.controllers))
        this.bindEvents();
    }

    public dispose(): void {
        this.controllers.forEach(this.unbindControllerEvents.bind(this));
        this.controllers.forEach(controller => controller.dispose());
        this.controllers.clear();
    };

    public set enabled(enabled: boolean) {
        this.controllers.forEach(controller => {
            controller.enabled = enabled;
        });
    }

    public get enabled(): boolean {
        if (this.controllers.size === 0) {
            return false;
        }
        return Array.from(this.controllers)
            .some(controller => controller.enabled);
    }

    private bindEvents() {
        this.controllers.forEach(this.bindControllerEvents.bind(this));
    }

    private bindControllerEvents(controller: Controller): void {
        controller.addEventListener("changed", this.dispatcher);
        controller.addEventListener("success", this.dispatcher);
    }

    private unbindControllerEvents(controller: Controller): void {
        controller.removeEventListener("changed", this.dispatcher);
        controller.removeEventListener("success", this.dispatcher);
    }

    private customDispatchEvent(event: Viewport2DEvent<any>) {
        const newEvent = cloneEvent(event);
        return this.dispatchEvent(newEvent);
    }
};


export function makeComposedTransformController(
    controllers: Iterable<Controller>
): Controller {
    return new Impl(controllers);
}
