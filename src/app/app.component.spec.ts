import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { ApiService } from './services/api.service';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('AppComponent', () => {
    let component: AppComponent;
    let fixture: ComponentFixture<AppComponent>;
    let apiServiceMock: any;

    beforeEach(async () => {
        apiServiceMock = {
            getUsers: jasmine.createSpy('getUsers').and.returnValue(of([])),
            createUser: jasmine.createSpy('createUser').and.returnValue(of({})),
            updateUser: jasmine.createSpy('updateUser').and.returnValue(of({})),
            deleteUser: jasmine.createSpy('deleteUser').and.returnValue(of({}))
        };

        await TestBed.configureTestingModule({
            imports: [AppComponent],
            providers: [
                { provide: ApiService, useValue: apiServiceMock },
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call getUsers on init', () => {
        expect(apiServiceMock.getUsers).toHaveBeenCalled();
    });

    it('should render title', () => {
        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.querySelector('h1')?.textContent).toContain('User Directory');
    });
});
