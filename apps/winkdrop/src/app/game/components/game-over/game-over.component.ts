import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AudioType } from '../../../services/audio-data';
import { AudioService } from '../../../services/audio.service';
import { GameStats } from '../../models/game-stats';

@Component({
  selector: 'wd-game-over',
  templateUrl: './game-over.component.html',
  styleUrls: ['./game-over.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, MatButtonModule, MatDialogModule],
})
export class GameOverComponent implements OnInit {
  public readonly dialogRef = inject<MatDialogRef<GameOverComponent>>(MatDialogRef);
  public readonly gameStats = inject<GameStats>(MAT_DIALOG_DATA);
  private readonly audioService = inject(AudioService);

  ngOnInit(): void {
    this.audioService.PlayAudio(AudioType.GameOver);
  }

  newGame(): void {
    this.dialogRef.close(true);
  }

  exit(): void {
    this.dialogRef.close(false);
  }
}
