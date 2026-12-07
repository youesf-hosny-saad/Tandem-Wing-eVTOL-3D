/**
 * @fileoverview Lightweight publish/subscribe EventBus for decoupled cross-module communication.
 */

export class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  init() {
    return this;
  }

  on(event, handler) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    const set = this._listeners.get(event);
    if (set) {
      set.delete(handler);
      if (set.size === 0) this._listeners.delete(event);
    }
  }

  emit(event, payload) {
    const set = this._listeners.get(event);
    if (!set) return;
    for (const handler of [...set]) {
      handler(payload);
    }
  }

  dispose() {
    this._listeners.clear();
  }
}
