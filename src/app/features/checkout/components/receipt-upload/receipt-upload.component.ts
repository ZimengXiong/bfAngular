import { Component, input, output, signal, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { injectMutation, injectAuth } from 'convex-angular';
import { api } from '../../../../../../convex/_generated/api';
import type { Id } from '../../../../../../convex/_generated/dataModel';

@Component({
  selector: 'app-receipt-upload',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="bg-white rounded-xl shadow-md p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-4">
          Upload Zelle Receipt
        </h2>

        <!-- Payment Summary -->
        <div [class]="isCashOption() ? 'bg-amber-50 border border-amber-200' : 'bg-green-50 border border-green-200'"
             class="rounded-lg p-4 mb-6">
          <div class="flex items-center mb-3">
            <span class="text-2xl mr-3">{{ isCashOption() ? '💵' : '💸' }}</span>
            <h3 [class]="isCashOption() ? 'text-amber-800' : 'text-green-800'" class="font-semibold">
              {{ isCashOption() ? 'Deposit Payment (Cash Option)' : 'Full Payment (Zelle Option)' }}
            </h3>
          </div>

          <div [class]="isCashOption() ? 'text-amber-700' : 'text-green-700'" class="text-3xl font-bold mb-2">
            \${{ totalAmount().toFixed(2) }}
          </div>

          <p [class]="isCashOption() ? 'text-amber-600' : 'text-green-600'" class="text-sm">
            @if (isCashOption()) {
              This is your deposit. You'll pay the remaining \${{ remainingBalance().toFixed(2) }} in cash before camp.
            } @else {
              This is your full balance. No additional payment needed.
            }
          </p>
        </div>

        <!-- Zelle Instructions -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 class="font-medium text-blue-800 flex items-center">
            <span class="mr-2">📱</span>
            Send Zelle Payment To:
          </h3>
          <div class="mt-3 bg-white rounded-lg p-3 border border-blue-200">
            <div class="text-lg font-mono font-semibold text-blue-900">
              payments&#64;berryfuncamp.com
            </div>
          </div>
          <p class="text-blue-600 text-sm mt-3">
            After sending the payment, take a screenshot of the confirmation and upload it below.
          </p>
        </div>

        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="handleSubmit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Zelle Confirmation Screenshot *
            </label>
            <input
              #fileInput
              type="file"
              accept="image/*,.pdf"
              (change)="handleFileChange($event)"
              class="hidden"
            />
            <div
              (click)="fileInput.click()"
              class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-berry-500 transition-colors"
            >
              @if (preview()) {
                <img
                  [src]="preview()"
                  alt="Receipt preview"
                  class="max-h-48 mx-auto rounded"
                />
              } @else if (file()) {
                <div class="text-gray-600">
                  <span class="text-4xl">📄</span>
                  <p class="mt-2">{{ file()!.name }}</p>
                </div>
              } @else {
                <div class="text-gray-500">
                  <span class="text-4xl">📎</span>
                  <p class="mt-2">Click to upload screenshot</p>
                  <p class="text-sm">PNG, JPG, or PDF</p>
                </div>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Amount Sent *
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  [(ngModel)]="amount"
                  name="amount"
                  required
                  class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
                />
              </div>
              <p class="text-xs text-gray-500 mt-1">
                Expected: \${{ totalAmount().toFixed(2) }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Zelle Confirmation Number
              </label>
              <input
                type="text"
                [(ngModel)]="transactionRef"
                name="transactionRef"
                placeholder="e.g., 123456789"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-berry-500 focus:border-berry-500 outline-none"
              />
            </div>
          </div>

          @if (isCashOption()) {
            <div class="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
              <p class="font-medium text-gray-700 mb-2">What happens next?</p>
              <ol class="list-decimal list-inside space-y-1">
                <li>We'll verify your deposit within 1-2 business days</li>
                <li>Your spots will be confirmed once verified</li>
                <li>Pay remaining \${{ remainingBalance().toFixed(2) }} in cash before camp starts</li>
              </ol>
            </div>
          }

          <div class="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              (click)="cancel.emit()"
              [disabled]="isUploading()"
              class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Back
            </button>
            <button
              type="submit"
              [disabled]="!file() || isUploading()"
              class="bg-berry-600 hover:bg-berry-700 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {{ isUploading() ? 'Submitting...' : 'Submit Receipt' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ReceiptUploadComponent {
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  ledgerItemIds = input.required<Id<'ledgerItems'>[]>();
  totalAmount = input.required<number>();
  paymentMethod = input.required<'zelle' | 'cash'>();
  fullAmount = input.required<number>();
  depositAmount = input.required<number>();
  success = output();
  cancel = output();

  private auth = injectAuth();
  private generateUploadUrlMutation = injectMutation(api.files.generateUploadUrl);
  private submitReceiptMutation = injectMutation(api.receipts.submitReceipt);

  file = signal<File | null>(null);
  preview = signal<string | null>(null);
  transactionRef = '';
  amount = '';
  isUploading = signal(false);
  error = signal('');

  isCashOption = () => this.paymentMethod() === 'cash';
  remainingBalance = () => this.fullAmount() - this.depositAmount();

  constructor() {
    // Initialize amount with totalAmount
    this.amount = this.totalAmount().toString();
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectedFile = input.files?.[0];
    if (selectedFile) {
      this.file.set(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => this.preview.set(reader.result as string);
        reader.readAsDataURL(selectedFile);
      } else {
        this.preview.set(null);
      }
    }
  }

  async handleSubmit(): Promise<void> {
    const currentFile = this.file();
    if (!currentFile || !this.auth.isAuthenticated()) return;

    this.error.set('');
    this.isUploading.set(true);

    try {
      const uploadUrl = await this.generateUploadUrlMutation.mutate({});

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': currentFile.type },
        body: currentFile,
      });

      if (!response.ok) {
        throw new Error('Failed to upload file');
      }

      const { storageId } = await response.json();

      // If cash option, pass the remaining balance to create a second cash receipt
      const cashBalanceAmount = this.isCashOption() ? this.remainingBalance() : undefined;

      await this.submitReceiptMutation.mutate({
        storageId,
        amount: parseFloat(this.amount),
        paymentMethod: 'zelle',
        transactionRef: this.transactionRef || undefined,
        ledgerItemIds: this.ledgerItemIds(),
        cashBalanceAmount,
      });

      this.success.emit();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to submit receipt');
    } finally {
      this.isUploading.set(false);
    }
  }
}
