import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { UiStateService } from '../services/ui-state.service';
import { AuthService } from '../services/auth.service';

export const uiStateInterceptor: HttpInterceptorFn = (req, next) => {
  const ui = inject(UiStateService);
  const auth = inject(AuthService);

  ui.startRequest();
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && auth.isAuthenticated()) {
        auth.logout();
        ui.showError('Your session expired. Please log in again.');
      } else if (err.status === 0) {
        ui.showError('Cannot reach the server. Please check that the API is running.');
      } else if (err.status >= 500) {
        ui.showError(err.error?.detail || 'An unexpected server error occurred.');
      }
      return throwError(() => err);
    }),
    finalize(() => ui.endRequest())
  );
};