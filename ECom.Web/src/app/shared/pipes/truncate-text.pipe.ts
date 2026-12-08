import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncateText',
  standalone: true
})
export class TruncateTextPipe implements PipeTransform {
  transform(value: string | undefined | null, limit = 40): string {
    if (!value) return '-';
    return value.length > limit ? `${value.slice(0, limit)}...` : value;
  }
}