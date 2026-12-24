import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { describe, it, expect, beforeEach } from 'vitest';
import { provideTranslocoTesting } from '@web-games/shared';
import { provideAppShell } from '../../config/app-shell.config';
import { InstallPwaDialog } from './install-pwa';

describe('InstallPwaDialog', () => {
  let component: InstallPwaDialog;
  let fixture: ComponentFixture<InstallPwaDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstallPwaDialog],
      providers: [
        {
          provide: MatDialogRef,
          useValue: {
            close: () => undefined,
          },
        },
        provideAppShell({ appName: 'Emoji Swap', appIconUrl: '/icons/custom.png' }),
        provideTranslocoTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InstallPwaDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and bind configured app shell branding', () => {
    expect(component).toBeTruthy();
    expect(component.appShell.appName).toBe('Emoji Swap');

    const img = fixture.nativeElement.querySelector('.pwa-icon') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('alt')).toBe('Emoji Swap Icon');
    expect(img?.getAttribute('src')).toBe('/icons/custom.png');
  });
});
