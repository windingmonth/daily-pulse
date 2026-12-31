export interface Poolable {
  active: boolean;
}

export class ObjectPool<T extends Poolable> {
  private readonly items: T[] = [];
  private readonly freeStack: T[] = [];
  private readonly createFn: () => T;
  private readonly maxSize: number;

  constructor(initialSize: number, maxSize: number, createFn: () => T) {
    this.createFn = createFn;
    this.maxSize = Math.max(initialSize, maxSize);
    for (let i = 0; i < initialSize; i++) {
      const item = this.createFn();
      item.active = false;
      this.items.push(item);
      this.freeStack.push(item);
    }
  }

  acquire(): T | null {
    let item = this.freeStack.pop();
    if (!item) {
      if (this.items.length >= this.maxSize) {
        return null;
      }
      item = this.createFn();
      this.items.push(item);
    }
    item.active = true;
    return item;
  }

  release(item: T): void {
    if (!item.active) return;
    item.active = false;
    this.freeStack.push(item);
  }

  releaseAll(onRelease?: (item: T) => void): void {
    this.freeStack.length = 0;
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.active && onRelease) {
        onRelease(item);
      }
      item.active = false;
      this.freeStack.push(item);
    }
  }

  forEachActive(fn: (item: T, index: number) => void): void {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.active) {
        fn(item, i);
      }
    }
  }

  get activeCount(): number {
    return this.items.length - this.freeStack.length;
  }

  get totalCount(): number {
    return this.items.length;
  }
}
