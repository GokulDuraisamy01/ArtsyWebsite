import { Injectable, signal } from "@angular/core";

@Injectable({
    providedIn: 'root',
})
export class SpinnerService {
    isLoading = signal(false);

    isModalLoading = signal(false);

    show() {
        this.isLoading.set(true);
    }

    hide() {
        this.isLoading.set(false);
    }
}