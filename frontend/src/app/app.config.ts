import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  importProvidersFrom,
  provideAppInitializer,
  inject,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { en_US, provideNzI18n } from 'ng-zorro-antd/i18n';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { FormsModule } from '@angular/forms';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { NzConfig, provideNzConfig } from 'ng-zorro-antd/core/config';
import { credentialsInterceptor } from './credentials-interceptor';
import { authInterceptor } from './auth/auth-interceptor';
import { Auth } from './auth';
import { catchError, of } from 'rxjs';
import { errorMessageInterceptor } from './error-message-interceptor';
import { SubjectService } from './subject/subject-service';

registerLocaleData(en);

const nzZorroConfig: NzConfig = {
  card: {
    nzHoverable: true
  },
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideAppInitializer(() => {
      return inject(Auth).getMe().pipe(catchError(err => of(err)))
    }),
    provideAppInitializer(() => {
      return inject(SubjectService).getSubjects({
        pageIndex: 0, pageSize: 100
      }).pipe(catchError(err => of(err)));
    }),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideNzI18n(en_US),
    importProvidersFrom(FormsModule),
    provideAnimationsAsync(),
    provideHttpClient(
      withInterceptors([credentialsInterceptor, errorMessageInterceptor, authInterceptor])
    ),
    provideNzConfig(nzZorroConfig)
  ]
};
