export type ApiSuccess<K extends string, T> = {
    status: 'success';
} & {
    [P in K]: T;
};

export type ApiState<K extends string, T> =
    | { status: 'loading' }
    | ApiSuccess<K, T>
    | { status: 'error'; message: string };