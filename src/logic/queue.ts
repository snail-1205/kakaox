export class ThrottledQueue {
    private _queue: QueueItem[];
    private _task: NodeJS.Timeout | null;
    private _lastProcessedAt: number;

    constructor(private _delay: number) {
        this._queue = [];
        this._task = null;
        this._lastProcessedAt = 0;
    }

    add(...items: QueueItem[]) {
        let time = Date.now();

        if (this._lastProcessedAt + this._delay < time && this._queue.length == 0) {
            this._lastProcessedAt = time;

            let item = items.shift();

            if (item) item();
        }
        this._queue.push(...items);

        if (!this._task) {
            this.start();
        }
    }

    start() {
        if (this._task) {
            clearInterval(this._task);
        }
        this._task = setInterval(this._pop.bind(this), this._delay);
    }

    private _pop() {
        let item = this._queue.shift();

        if (item) {
            this._lastProcessedAt = Date.now();
            item();
        }
    }
}

export class AsyncThrottledQueue {
    private _queue: AsyncQueueItem[];
    private _loading: Promise<any> | undefined;

    constructor(private _delay: number) {
        this._queue = [];
    }

    async add(item: AsyncQueueItem) {
        this._queue.push(item);
        if (this._queue.length == 1 && !this._loading) this.load();
    }

    private async load() {
        if (this._loading) {
            await this._loading;
        }
        const item = this._queue.shift();

        if (item) {
            this._loading = Promise.all([
                new Promise<void>(async (resolve) => {
                    await item();
                    this.load();
                    resolve();
                }),
                new Promise<void>((res) => setTimeout(res, this._delay))
            ]).finally(() => {
                this._loading = undefined;
            });
        }
    }
}

type QueueItem = () => void;
type AsyncQueueItem = () => void | Promise<void>;
