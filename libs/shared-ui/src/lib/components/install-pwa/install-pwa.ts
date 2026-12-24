import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { PwaInstallService } from '@web-games/shared';
import { TranslocoPipe } from '@jsverse/transloco';
import { APP_SHELL_CONFIG } from '../../config/app-shell.config';

@Component({
  selector: 'wg-install-pwa',
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule, TranslocoPipe],
  templateUrl: './install-pwa.html',
  styleUrl: './install-pwa.scss',
})
export class InstallPwaDialog {
  public pwaInstallService = inject(PwaInstallService);
  public appShell = inject(APP_SHELL_CONFIG);
  private dialogRef = inject(MatDialogRef<InstallPwaDialog>);

  public async onInstallClick(): Promise<void> {
    const result = await this.pwaInstallService.promptInstall();
    if (result === 'accepted') {
      this.dialogRef.close(true);
    }
  }
}
