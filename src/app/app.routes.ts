import { Routes } from '@angular/router';
import { PersonaListComponent } from './features/pages/persona-list/persona-list.component';
import { ProductoListComponent } from './features/pages/producto-list/producto-list.component';
import { AboutComponent } from './features/pages/about/about.component';
import { LoginComponent } from './features/pages/auth/login/login.component';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: '', 
    redirectTo: '/personas', 
    pathMatch: 'full' 
  },
  { 
    path: 'personas', 
    component: PersonaListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'productos', 
    component: ProductoListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'about', 
    component: AboutComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/personas' }
];