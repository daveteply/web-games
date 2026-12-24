import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WebShareService } from './web-share.service';

describe('WebShareService', () => {
  let service: WebShareService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WebShareService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should detect share availability safely', () => {
    expect(typeof service.canShare()).toBe('boolean');
  });

  it('should trigger anchor download when downloadDataUrl is called', () => {
    const clickSpy = vi.fn();
    const mockAnchor = {
      download: '',
      href: '',
      click: clickSpy,
    } as unknown as HTMLAnchorElement;

    const appendSpy = vi.fn();
    const removeSpy = vi.fn();
    const mockDoc = {
      createElement: vi.fn().mockReturnValue(mockAnchor),
      body: {
        appendChild: appendSpy,
        removeChild: removeSpy,
      },
    } as unknown as Document;

    service.downloadDataUrl('data:image/png;base64,abc', 'screenshot.png', mockDoc);

    expect(mockAnchor.download).toBe('screenshot.png');
    expect(mockAnchor.href).toBe('data:image/png;base64,abc');
    expect(appendSpy).toHaveBeenCalledWith(mockAnchor);
    expect(clickSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalledWith(mockAnchor);
  });
});
