import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    return next(req).pipe(
        catchError((error) => {
            console.error('Interceptor caught error:', error);
            // We can add global error handling logic here, e.g., showing a toast
            // For this demo, we'll just re-throw it so components can handle specific cases if needed
            // OR we can return a fallback if we want to suppress it globally, but usually we rethrow.
            // However, to match our previous behavior of "keeping the app alive", we might want to handle it.
            // But interceptors usually shouldn't swallow errors unless they can recover.
            // Let's rethrow for now, and we'll see if we need to adjust.
            return throwError(() => error);
        })
    );
};
