export type EventTypeNames = "transform";


export interface EventPayloads {
    "transform": {
        transform: DOMMatrixReadOnly,
    },
}

export type Viewport2DEvent<T extends EventTypeNames>
    = CustomEvent<EventPayloads[T]>;
export type EventTransform = Viewport2DEvent<"transform">;

export type Viewport2DEventListener<T extends EventTypeNames> =
    | EventListenerOrEventListenerObject
    | null
    | ((event: Viewport2DEvent<T>) => void)
;


export interface TypedEventTarget extends EventTarget {
    addEventListener<K extends EventTypeNames>(
        type: K,
        listener: Viewport2DEventListener<K>,
        options?: boolean | AddEventListenerOptions
    ): void;

    removeEventListener<K extends EventTypeNames>(
        type: K,
        listener: Viewport2DEventListener<K>,
        options?: boolean | EventListenerOptions
    ): void;

    dispatchEvent<K extends EventTypeNames>(event: Viewport2DEvent<K>): boolean;
}
