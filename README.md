# ComfyUI QR Code Generator

A quick demo of Typescript ComfyUI Client, integrating both HTTP API and WebSocket for generating artistic QR codes using ComfyUI. Built with Angular 21 and TailwindCSS.

![Demo Screenshot](demo-screenshot.png)

## ⚡ Tech Stack

- **Frontend Framework:** Angular v21
- **Styling:** TailwindCSS v4
- **State Management:** Angular Signals
- **Backend/Engine:** ComfyUI
- **Data Transfer:** Replaces generic node inputs via a custom `NodeMapper` utility using WebSockets.

## 🚀 Features

- **WebSocket Integration**: Real-time monitoring of execution status (queue, progress, node completion).
- **Workflow Management**: Load and parse ComfyUI workflow JSON files.
- **Dynamic Input Modification**: Easily modify node parameters (seeds, dimensions, text) using the `NodeMapper` utility without manually traversing complex JSON structures.
- **Image Retrieval**: Automatically fetches generated images upon workflow completion.
- **Modern Angular**: Built with Angular 21 features and standard `HttpClient`.

## 🎥 Demo

![Demo Video](demo-video.mp4)

## 🛠️ Installation & Setup

### Prerequisites

- Node.js - v20.19.0 or newer for running Angular V21 [Angular](https://angular.dev/installation)
- [ComfyUI](https://github.com/comfyanonymous/ComfyUI) installed and running locally.

### Step-by-Step Guide

1.  **Prepare ComfyUI:**
    *   Install ComfyUI if you haven't already.
    *   Open the `workflow.json` located in the `public/` folder of this repository.
    *   Download any missing models and custom nodes as required by the workflow (e.g., ControlNET models, Checkpoints).
    *   Ensure your ComfyUI server is running. Note the port number (default is `8188`).

2.  **Clone the repository:**
   ```bash
   git clone https://github.com/dumenu8/angular-comfyui-client.git
   ```

3.  **Configure Networking:**
    *   If your ComfyUI server runs on a port other than `9712`, update the `src/proxy.conf.json` file.
    *   **CORS/Origin Fix:** The proxy configuration is pre-tuned to handle CORS. It manually injects the `Origin` header to match the target host, preventing `403 Forbidden` errors.

4.  **Install Dependencies:**
    ```bash
    npm install
    ```

5.  **Run the Application:**
    ```bash
    npx ng serve
    ```
    Navigate to `http://localhost:4200` in your browser.

## 🤝 Credits

- **QR Code Generation Library:** Based on the excellent work by [Nayuki](https://github.com/nayuki/QR-Code-generator/tree/master/typescript-javascript).
