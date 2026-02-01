
import { Component, OnInit, signal, WritableSignal, ElementRef, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ComfyUIService, GeneratedImage } from './services/comfy-ui.service';
import { NodeMapper } from './utils/node-mapper';
import { QrCode } from './utils/qrcodegen';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  title = 'ComfyUI QR Generator';

  promptText = signal('a hamburger on a wooden table');
  qrText = signal('https://google.com');
  size = signal(500);
  isGenerating = signal(false);
  isConnected = signal(false);
  progress = signal(0);
  statusMessage = signal('Initializing...');

  currentImage = signal<GeneratedImage | null>(null);
  history = signal<GeneratedImage[]>([]);

  // New signal for the base64 Preview
  qrImageSrc = signal('');

  @ViewChild('qrCanvas') canvas!: ElementRef<HTMLCanvasElement>;

  private workflow: any = null;

  constructor(
    private comfyService: ComfyUIService,
    private http: HttpClient
  ) {
    effect(() => {
      if (this.qrText()) {
        // Use the new toDataUrl method with 50px padding
        const base64 = QrCode.toDataUrl(this.qrText(), this.size(), 50);
        this.qrImageSrc.set(base64);
      }
    });
  }

  ngOnInit() {
    this.comfyService.connect();

    this.comfyService.connectionStatus$.subscribe(status => {
      this.isConnected.set(status);
      this.statusMessage.set(status ? 'Connected to ComfyUI' : 'Disconnected from ComfyUI');
    });

    this.comfyService.progress$.subscribe(p => {
      this.progress.set(Math.round((p.value / p.max) * 100));
      this.statusMessage.set(`Generating... ${this.progress()}%`);
    });

    this.comfyService.currentImage$.subscribe(img => {
      this.currentImage.set(img);
      this.history.update(h => [img, ...h]);
      this.isGenerating.set(false);
      this.progress.set(100);
      this.statusMessage.set('Generation Complete');
    });

    // Attempt to load workflow
    // Assuming the user will place 'workflow.json' in 'public/assets' or just 'public'
    // in Angular 18+, 'public' is served at root.
    this.http.get('workflow.json').subscribe({
      next: (data) => {
        this.workflow = data;
        console.log('Workflow loaded', this.workflow);
      },
      error: (err) => {
        console.warn('Could not load workflow.json. Please ensure it exists in public/', err);
        this.statusMessage.set('Error: workflow.json not found.');
      }
    });
  }

  generate() {
    if (!this.isConnected()) {
      this.statusMessage.set('Error: Not connected to ComfyUI');
      return;
    }
    if (!this.workflow) {
      this.statusMessage.set('Error: Workflow not loaded');
      return;
    }
    if (!this.promptText().trim()) {
      this.statusMessage.set('Please enter a prompt');
      return;
    }
    if (!this.qrText().trim()) {
      this.statusMessage.set('Please enter QR content');
      return;
    }

    this.isGenerating.set(true);
    this.progress.set(0);
    this.statusMessage.set('Queuing prompt...');

    // Show QR code as placeholder
    /*if (this.qrImageSrc()) {
      this.currentImage.set({
        filename: 'preview.png',
        subfolder: '',
        type: 'temp',
        url: this.qrImageSrc(),
        promptId: ''
      });
    }*/

    // Update Workflow

    // 1. Update QR Image (Base64) - Node 33
    const base64LoaderId = '33';
    if (this.workflow[base64LoaderId]) {
      // Strip data URL prefix to get raw base64
      const rawBase64 = this.qrImageSrc().split(',')[1];
      NodeMapper.updateNodeInput(this.workflow, base64LoaderId, 'base64_data', rawBase64);
    }

    // 2. Update Artistic Prompt (Node 26)
    NodeMapper.updateNodeInput(this.workflow, '26', 'text', this.promptText());

    // 3. Update Seed (Node 35)
    NodeMapper.updateNodeInput(this.workflow, '35', 'seed', NodeMapper.generateSeed());

    // 4. Update Dimensions (Node 8) - Removed as per workflow change

    // Submit
    this.comfyService.queuePrompt(this.workflow).subscribe({
      next: (res) => {
        console.log('Prompt queued', res);
      },
      error: (err) => {
        console.error('Error queuing prompt', err);
        this.isGenerating.set(false);
        this.statusMessage.set('Error submitting prompt');
      }
    });
  }

}
