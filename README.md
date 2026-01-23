# bnet - Multi-Application Launcher

## Purpose and Description
This project, named `bnet`, serves as a custom application launcher designed to manage and launch multiple applications simultaneously. Its core functionality revolves around an array of applications defined in a configuration file, where the first application in the array is designated as the "main" application. A key feature is its ability to automatically close all other launched applications when the main application is terminated.

Initially, `bnet` was developed to facilitate the launching and management of Battle.net and its associated helper applications. However, its design, particularly the use of a customizable `launcher.json` configuration file, allows it to be easily adapted and used for launching any set of applications.

## Features
-   **Multi-Application Launching:** Launch an array of applications with a single command.
-   **Main Application Dependency:** Automatically closes all dependent applications when the primary designated application is closed.
-   **Configurable:** Uses a `launcher.json` file for easy customization of applications to launch.
-   **Flexible Use:** While initially for Battle.net, it's generic enough for any application set.

## Usage

### Prerequisites
-   Node.js (LTS recommended)

### Running the Application
To run the launcher in development mode:

```bash
npm start
```
or
```bash
node index
```

### Building the Executable
To build a standalone executable (if `build.js` is configured for it):

```bash
npm run build
```
or
```bash
node build
```

## Configuration

The behavior of `bnet` is controlled by the `launcher.json` file. This file defines the array of applications to be launched, with the first entry in the array being considered the main application. You can edit this file to customize which applications `bnet` manages.

Example `launcher.json` structure:
```json
[
  "Battle.net.exe",
  "WC3-inventory-ALT-QWASZX.exe"  
]
```
The `launcher.json` file should contain an array of strings, where each string is the name of an executable to be launched. The first executable in the array is considered the "main" application. Ensure these executables are accessible from the project's working directory or their full paths are provided.
