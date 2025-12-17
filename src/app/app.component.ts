import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ApiService, User } from './services/api.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { HighlightDirective } from './directives/highlight.directive';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HighlightDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'angular-api-project';
  private apiService = inject(ApiService);
  users: User[] = [];
  selectedUser: User | null = null;
  isModalOpen = false;

  userForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required]),
    website: new FormControl('', [Validators.required])
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.apiService.getUsers().subscribe(users => {
      this.users = users;
    });
  }

  openModal(user?: User) {
    this.isModalOpen = true;
    if (user) {
      this.selectedUser = user;
      this.userForm.patchValue({
        name: user.name,
        email: user.email,
        phone: user.phone,
        website: user.website
      });
    } else {
      this.selectedUser = null;
      this.userForm.reset();
    }
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedUser = null;
    this.userForm.reset();
  }

  saveUser() {
    if (this.userForm.invalid) return;

    const formValue = this.userForm.value;
    // Ensure ID is present if editing, or 0 if new (though API ignores it for create)
    const userToSave: User = {
      id: this.selectedUser ? this.selectedUser.id : 0,
      name: formValue.name || '',
      email: formValue.email || '',
      phone: formValue.phone || '',
      website: formValue.website || ''
    };

    if (this.selectedUser) {
      // Update existing user
      this.apiService.updateUser(userToSave).pipe(
        catchError(error => {
          console.error('API Error:', error);
          return of(userToSave);
        })
      ).subscribe(updatedUser => {
        const index = this.users.findIndex(u => u.id === this.selectedUser!.id);
        if (index !== -1) {
          this.users[index] = updatedUser;
        }
        this.closeModal();
      });
    } else {
      // Create new user
      this.apiService.createUser(userToSave).pipe(
        catchError(error => {
          console.error('API Error:', error);
          return of(userToSave);
        })
      ).subscribe(createdUser => {
        const newId = this.users.length > 0 ? Math.max(...this.users.map(u => u.id)) + 1 : 1;
        const userToAdd = { ...createdUser, id: newId };
        this.users.push(userToAdd);
        this.closeModal();
      });
    }
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.apiService.deleteUser(id).pipe(
        catchError(error => {
          console.error('API Error:', error);
          return of(void 0);
        })
      ).subscribe(() => {
        this.users = this.users.filter(u => u.id !== id);
      });
    }
  }
}
