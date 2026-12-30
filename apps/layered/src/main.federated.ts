import('./main');

// Registers framework entry points that only remotes use, without loading them here.
export const provided = [() => import('@angular/forms'), () => import('@angular/core/rxjs-interop')];
