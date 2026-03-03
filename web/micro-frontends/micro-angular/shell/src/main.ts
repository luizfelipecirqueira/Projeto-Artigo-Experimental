import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import './web-vitals-init';

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
