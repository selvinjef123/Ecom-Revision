import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function postalCodeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').toString().trim();
    if (!value) return null;
    return /^\d{5,6}$/.test(value) ? null : { invalidPostalCode: true };
  };
}

export function noPoBoxValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').toString().toLowerCase();
    return /\bp\.?\s*o\.?\s*box\b/.test(value) ? { poBoxNotAllowed: true } : null;
  };
}