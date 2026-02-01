
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, BehaviorSubject } from 'rxjs';

export interface PromptStatus {
    value: number;
    max: number;
}

export interface GeneratedImage {
    filename: string;
    subfolder: string;
    type: string;
    url: string;
    promptId: string;
}

@Injectable({
    providedIn: 'root'
})
export class ComfyUIService {
    private readonly BASE_URL = '';
    // Proxy routes /ws to localhost:9712/ws
    private get WS_URL() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${protocol}//${window.location.host}/ws`;
    }

    private clientId: string;
    private socket: WebSocket | null = null;

    // Observables for UI updates
    public connectionStatus$ = new BehaviorSubject<boolean>(false);
    public progress$ = new Subject<PromptStatus>();
    public currentImage$ = new Subject<GeneratedImage>();
    public nodeExecuting$ = new Subject<string>();

    constructor(private http: HttpClient) {
        this.clientId = crypto.randomUUID();
    }

    connect() {
        if (this.socket) {
            this.socket.close();
        }

        this.socket = new WebSocket(`${this.WS_URL}?clientId=${this.clientId}`);

        this.socket.onopen = () => {
            console.log('Connected to ComfyUI WebSocket');
            this.connectionStatus$.next(true);
        };

        this.socket.onclose = () => {
            console.log('Disconnected from ComfyUI WebSocket');
            this.connectionStatus$.next(false);
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };

        this.socket.onmessage = (event) => {
            this.handleMessage(event.data);
        };
    }

    private handleMessage(data: string) {
        try {
            const msg = JSON.parse(data);
            switch (msg.type) {
                case 'status':
                    // handle queue remaining if needed
                    break;
                case 'execution_start':
                    // msg.data.prompt_id
                    break;
                case 'executing':
                    if (msg.data.node) {
                        this.nodeExecuting$.next(msg.data.node);
                    }
                    break;
                case 'progress':
                    this.progress$.next({
                        value: msg.data.value,
                        max: msg.data.max
                    });
                    break;
                case 'executed':
                    if (msg.data.output && msg.data.output.images) {
                        const images = msg.data.output.images;
                        for (const img of images) {
                            const url = `${this.BASE_URL}/view?filename=${encodeURIComponent(img.filename)}&type=${img.type}&subfolder=${encodeURIComponent(img.subfolder)}`;
                            this.currentImage$.next({
                                filename: img.filename,
                                subfolder: img.subfolder,
                                type: img.type,
                                url: url,
                                promptId: msg.data.prompt_id
                            });
                        }
                    }
                    break;
            }
        } catch (e) {
            console.error('Error parsing WS message', e);
        }
    }

    queuePrompt(workflow: any): Observable<any> {
        const payload = {
            prompt: workflow,
            client_id: this.clientId
        };
        return this.http.post(`${this.BASE_URL}/prompt`, payload);
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
        }
    }
}
