import {
    type TypedEventTarget,
} from './events';


export interface Controller extends TypedEventTarget {
    dispose(): void;
    enabled: boolean;
};
