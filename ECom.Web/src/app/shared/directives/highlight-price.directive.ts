import { Directive, ElementRef, Input, OnChanges, inject } from '@angular/core';

@Directive({
  selector: '[appHighlightPrice]',
  standalone: true
})
export class HighlightPriceDirective implements OnChanges {
  @Input() appHighlightPrice = 0;
  private el = inject(ElementRef<HTMLElement>);

  ngOnChanges(): void {
    const isPremium = this.appHighlightPrice >= 500;
    this.el.nativeElement.style.fontWeight = isPremium ? '700' : '400';
    this.el.nativeElement.style.color = isPremium ? '#0369a1' : 'inherit';
  }
}