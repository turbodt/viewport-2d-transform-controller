import { makeEventTransform, TypedEventTargetImpl } from "./events"

export class ControllerBaseImpl extends TypedEventTargetImpl {
    public enabled: boolean;

    public constructor() {
        super();
        this.enabled = true;
    }

    protected dispatchTransform(transform: DOMMatrixReadOnly): void {
        if (!this.enabled) {
            return;
        }

        const event = makeEventTransform(transform);
        this.dispatchEvent(event);
    }
}
