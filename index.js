const { exec, spawn } = require('child_process')
const path = require('path')
const https = require('https')
const fs = require('fs')
const os = require('os')
const tmpDir = process.env.TMP || process.env.TEMP || os.tmpdir()


const LAUNCHER_CONFIG_FILE = 'launcher.json'

class main {
    constructor() {
        this.main()
    }

    async main() {
        const launcherFilePath = path.join(__dirname, LAUNCHER_CONFIG_FILE);

        if (!fs.existsSync(launcherFilePath)) {
            const defaultPrograms = [
                "Battle.net.exe",
                "WC3-inventory-ALT-QWASZX.exe"
            ];
            fs.writeFileSync(launcherFilePath, JSON.stringify(defaultPrograms, null, 2), 'utf8');
            console.log(`Created default ${LAUNCHER_CONFIG_FILE}`);
        }

        try {
            const programsToLaunch = JSON.parse(fs.readFileSync(launcherFilePath, 'utf8'));
            if (!Array.isArray(programsToLaunch) || programsToLaunch.length === 0) {
                console.error(`${LAUNCHER_CONFIG_FILE} does not contain a valid array of programs or is empty.`);
                return;
            }

            const mainProgramName = programsToLaunch[0];
            const dependencyProgramNames = programsToLaunch.slice(1);

            let mainProcess = null;
            const dependencyProcesses = []; // Stores { pid, programName }

            // Launch main program
            console.log(`Launching main program: ${mainProgramName}`);
            try {
                // Use spawn to get a ChildProcess object for the actual application.
                // Detached: true and stdio: 'ignore' prevent the child process from keeping the parent alive
                // and avoid new console windows for GUI apps.
                let name = mainProgramName
                let args = name.split(' ')
                name = args.shift()
                mainProcess = spawn(name, args, {
                    cwd: __dirname, // Set current working directory for the spawned process
                    detached: true,
                    stdio: 'ignore'
                });
                // mainProcess.unref(); // Allow the parent process to exit independently

                console.log(`Main program ${mainProgramName} launched with PID: ${mainProcess.pid}`);

                mainProcess.on('close', (code, signal) => {
                    console.log(`Main program ${mainProgramName} (PID: ${mainProcess.pid}) closed with code ${code}, signal ${signal}. Terminating dependencies.`);
                    dependencyProcesses.forEach(dep => {
                        try {
                            if (os.platform() === 'win32') {
                                exec(`taskkill /PID ${dep.pid} /T /F`, (err) => {
                                    if (err) {
                                        console.error(`Error terminating dependency ${dep.programName} (PID: ${dep.pid}) with taskkill: ${err.message}`);
                                    } else {
                                        console.log(`Terminated dependency ${dep.programName} (PID: ${dep.pid}) using taskkill`);
                                    }
                                });
                            } else {
                                process.kill(dep.pid, 'SIGTERM'); // Send termination signal
                                console.log(`Terminated dependency ${dep.programName} (PID: ${dep.pid})`);
                            }
                        } catch (killError) {
                            // Catch error if process already exited
                            console.error(`Error terminating dependency ${dep.programName} (PID: ${dep.pid}): ${killError.message}`);
                        }
                    });
                });
                mainProcess.on('error', (err) => {
                    console.error(`Error in main program ${mainProgramName} (PID: ${mainProcess.pid}): ${err.message}`);
                });

            } catch (spawnError) {
                console.error(`Failed to launch main program ${mainProgramName}: ${spawnError.message}`);
            }

            // Launch dependency programs
            dependencyProgramNames.forEach(depProgramName => {
                console.log(`Launching dependency program: ${depProgramName}`);
                try {
                    let name = depProgramName
                    let args = name.split(' ')
                    name = args.shift()
                    const depProcess = spawn(name, args, {
                        cwd: __dirname, // Set current working directory for the spawned process
                        detached: true,
                        stdio: 'ignore'
                    });
                    depProcess.unref();
                    dependencyProcesses.push({
                        pid: depProcess.pid,
                        programName: depProgramName
                    });
                    console.log(`Dependency program ${depProgramName} launched with PID: ${depProcess.pid}`);
                    depProcess.on('error', (err) => {
                        console.error(`Error in dependency program ${depProgramName} (PID: ${depProcess.pid}): ${err.message}`);
                    });
                } catch (spawnError) {
                    console.error(`Failed to launch dependency program ${depProgramName}: ${spawnError.message}`);
                }
            });

        } catch (e) {
            console.error(`Error reading or parsing ${LAUNCHER_CONFIG_FILE}: ${e.message}`);
        }
    }
}

new main()
