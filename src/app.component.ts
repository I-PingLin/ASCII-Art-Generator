
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { GeminiService } from './services/gemini.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly userInput = signal('');
  readonly asciiArt = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly copyButtonText = signal('Copy');

  constructor(private readonly geminiService: GeminiService) {}

  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.userInput.set(target.value);
  }

  async generateAsciiArt(): Promise<void> {
    const text = this.userInput().trim();
    if (!text || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.asciiArt.set('');
    this.copyButtonText.set('Copy');

    try {
      const prompt = `Convert the following text into creative, high-quality ASCII art. The art should be detailed and clearly legible as the original text. Use a monospaced style. The final output must ONLY be the raw ASCII art, without any additional explanatory text, titles, or code fences (like \`\`\`asciiart).

Text to convert: "${text}"`;

      const result = await this.geminiService.generateContent(prompt);
      this.asciiArt.set(this.cleanResponse(result));
    } catch (error) {
      console.error('Error generating ASCII art:', error);
      this.errorMessage.set('Failed to generate ASCII art. Please try again later.');
    } finally {
      this.isLoading.set(false);
    }
  }

  copyToClipboard(): void {
    const art = this.asciiArt();
    if (!art || this.copyButtonText() === 'Copied!') {
      return;
    }
    navigator.clipboard.writeText(art).then(() => {
      this.copyButtonText.set('Copied!');
      setTimeout(() => this.copyButtonText.set('Copy'), 2000);
    }).catch(err => {
      console.error('Failed to copy text:', err);
      this.errorMessage.set('Could not copy to clipboard.');
    });
  }

  private cleanResponse(text: string): string {
      const cleaned = text.trim();
      if (cleaned.startsWith('```') && cleaned.endsWith('```')) {
          const innerText = cleaned.substring(3, cleaned.length - 3).trim();
          // Remove potential language specifier like `asciiart`
          return innerText.startsWith('asciiart\n') ? innerText.substring('asciiart\n'.length) : innerText;
      }
      return cleaned;
  }
}
