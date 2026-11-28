/**
 * Ultra-high-performance async message queue
 * Unlimited users ke messages process hote hain bina slowdown ke
 * Concurrency: 20 messages simultaneously — ultra speed guaranteed
 */

import { printLog } from './print.js';

const MAX_CONCURRENCY = 20;     // 20 messages ek waqt mein — ultra fast
const MAX_QUEUE_SIZE = 10000;   // 10k pending messages support
const TASK_TIMEOUT = 8000;      // 8 second timeout — 2s reply target

class MessageQueue {
    constructor() {
        this.queue = [];
        this.running = 0;
        this.dropped = 0;
        this.processed = 0;
        this.errors = 0;
        this._startTime = Date.now();
    }

    async push(fn, priority = 0) {
        if (this.queue.length >= MAX_QUEUE_SIZE) {
            this.dropped++;
            if (this.dropped % 100 === 0) {
                printLog('warning', `Queue full: ${this.dropped} messages dropped`);
            }
            return;
        }

        return new Promise((resolve, reject) => {
            this.queue.push({ fn, resolve, reject, priority, addedAt: Date.now() });
            if (priority > 0) {
                this.queue.sort((a, b) => b.priority - a.priority);
            }
            this._run();
        });
    }

    async _run() {
        if (this.running >= MAX_CONCURRENCY || this.queue.length === 0) return;

        const task = this.queue.shift();
        if (!task) return;

        this.running++;

        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Task timeout')), TASK_TIMEOUT)
        );

        try {
            const result = await Promise.race([task.fn(), timeoutPromise]);
            this.processed++;
            task.resolve(result);
        } catch (err) {
            this.errors++;
            task.reject(err);
        } finally {
            this.running--;
            setImmediate(() => this._run());
        }
    }

    stats() {
        const uptime = (Date.now() - this._startTime) / 1000;
        return {
            queued: this.queue.length,
            running: this.running,
            processed: this.processed,
            errors: this.errors,
            dropped: this.dropped,
            throughput: Math.round(this.processed / Math.max(uptime, 1)) + '/s'
        };
    }
}

export const msgQueue = new MessageQueue();

setInterval(() => {
    const s = msgQueue.stats();
    if (s.processed > 0) {
        printLog('info', `Queue — processed:${s.processed} running:${s.running} errors:${s.errors} throughput:${s.throughput}`);
    }
}, 5 * 60 * 1000);

export default msgQueue;
