export type EventTypeNames = "changed" | "success";


export interface EventPayloads {
    "changed": {
        transform: DOMMatrixReadOnly,
    },
    "success": {
        transform: DOMMatrixReadOnly,
    },
}

export type Viewport2DEvent<T extends EventTypeNames>
    = CustomEvent<EventPayloads[T]>;
export type EventChanged = Viewport2DEvent<"changed">;
export type EventSuccess = Viewport2DEvent<"success">;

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

    removeEventListener<T extends EventTypeNames>(
        type: T,
        listener: Viewport2DEventListener<T>,
        options?: boolean | EventListenerOptions
    ): void;

    dispatchEvent<T extends EventTypeNames>(event: Viewport2DEvent<T>): boolean;
}
