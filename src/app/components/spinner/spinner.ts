import { Component } from '@angular/core';

@Component({
  selector: 'app-spinner',
  imports: [],
  template: `
    <div class="overlay">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(11, 11, 12, 0.7);
      z-index: 9999; 
      display: flex;
      justify-content: center;
      align-items: center;
      backdrop-filter: blur(2px); 
    }

    
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #2a2a2f;
      border-top: 4px solid #f4f4f5;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class Spinner {

}