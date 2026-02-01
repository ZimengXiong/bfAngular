import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-gray-800 text-gray-300 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div class="flex items-center space-x-2 mb-4">
              <span class="text-2xl">🍓</span>
              <span class="text-xl font-bold text-white">Berry Fun Camp</span>
            </div>
            <p class="text-sm">
              Creating unforgettable summer memories for kids of all ages.
            </p>
          </div>

          <div>
            <h3 class="text-white font-semibold mb-4">Quick Links</h3>
            <ul class="space-y-2 text-sm">
              <li>
                <a routerLink="/sessions" class="hover:text-white transition-colors">
                  View Sessions
                </a>
              </li>
              <li>
                <a routerLink="/login" class="hover:text-white transition-colors">
                  Sign In
                </a>
              </li>
              <li>
                <a href="#" class="hover:text-white transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 class="text-white font-semibold mb-4">Contact</h3>
            <ul class="space-y-2 text-sm">
              <li>Email: info&#64;berryfuncamp.com</li>
              <li>Phone: (555) 123-4567</li>
              <li>123 Camp Road, Funville, CA 90210</li>
            </ul>
          </div>
        </div>

        <div class="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
          <p>&copy; {{ currentYear }} Berry Fun Camp. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
