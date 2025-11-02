
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgoDashboardComponent } from './ngo';
import { CommonModule } from '@angular/common';

describe('NgoDashboardComponent', () => {
  let component: NgoDashboardComponent;
  let fixture: ComponentFixture<NgoDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, NgoDashboardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(NgoDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
