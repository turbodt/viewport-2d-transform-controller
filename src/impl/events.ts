import {
    type EventTransform,
    type EventTypeNames,
    type TypedEventTarget,
    type Viewport2DEvent,
    type Viewport2DEventListener
} from '../events';


export class TypedEventTargetImpl
extends EventTarget
implements TypedEventTarget {
    public addEventListener<K extends EventTypeNames>(
        type: K,
        listener: Viewport2DEventListener<K>,
        options?: boolean | AddEventListenerOptions
    ) {
        super.addEventListener(type as string, listener as EventListener, options);
    }

    public removeEventListener<T extends EventTypeNames>(
        type: T,
        listener: Viewport2DEventListener<T>,
        options?: boolean | EventListenerOptions
    ) {
        super.removeEventListener(
            type as string,
            listener as EventListener,
            options
        );
    }

    public dispatchEvent<T extends EventTypeNames> (event: Viewport2DEvent<T>) {
        return super.dispatchEvent(event);
    }
}


export function makeEventTransform(
    transform: DOMMatrixReadOnly
): EventTransform {
    return new CustomEvent("transform", { detail: {transform} });
}


export function cloneEvent<T extends EventTypeNames>(
    event: Viewport2DEvent<T>
): Viewport2DEvent<T> {
    switch (event.type) {
        case "transform":
            return makeEventTransform(event.detail.transform);
    }
    throw new Error("Unknown event type");
}
