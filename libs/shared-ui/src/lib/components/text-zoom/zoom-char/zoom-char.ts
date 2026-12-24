import { Component, input } from '@angular/core';

@Component({
  selector: 'wg-zoom-char',
  imports: [],
  templateUrl: './zoom-char.html',
  styleUrl: './zoom-char.scss',
})
export class ZoomChar {
  text = input<string>('');
}
