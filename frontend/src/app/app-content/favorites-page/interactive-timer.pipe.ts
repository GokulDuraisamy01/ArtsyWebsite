import { Pipe, PipeTransform } from '@angular/core';
import { signal } from '@angular/core';

const currentTime = signal(new Date());
setInterval(() => currentTime.set(new Date()), 1000);

@Pipe({
  name: 'interactiveTimer',
  pure: false,
})
export class InteractiveTimerPipe implements PipeTransform {
  transform(addedAtValue: string | Date): string {
    const currTime = currentTime();
    const addedAt = new Date(addedAtValue);

    const diffInSeconds = Math.floor(
      (currTime.getTime() - addedAt.getTime()) / 1000
    );
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

    if (diffInSeconds <= 60) {
      return rtf.format(-diffInSeconds, 'second');
    } else if (diffInSeconds <= 3600) {
      return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
    } else if (diffInSeconds <= 86400) {
      return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
    }
    return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
  }
}
