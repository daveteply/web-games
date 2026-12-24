export type RendererBackend = 'webgl2' | 'webgpu' | 'canvas2d';

export type RendererStatus = 'uninitialized' | 'ready' | 'unavailable' | 'error';

/**
 * Renderer-agnostic lifecycle contract shared across WebGL2, WebGPU, and Canvas2D game backends.
 */
export interface GameRenderer {
  readonly backend: RendererBackend;
  readonly status: RendererStatus;
  init(canvas: HTMLCanvasElement): void | Promise<void>;
  resize(pixelRatio: number): void;
  dispose(): void;
}
