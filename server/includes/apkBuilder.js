const
    cp = require('child_process'),
    fs = require('fs'),
    path = require('path'),
    CONST = require('./const');

// Thanks -> https://stackoverflow.com/a/19734810/7594368
function javaversion(callback) {
    let spawn = cp.spawn('java', ['-version']);
    spawn.on('error', (err) => callback("Java Not Installed", null));
    spawn.stderr.on('data', (data) => {
        data = data.toString().split('\n')[0];
        var javaVersion = new RegExp('java version').test(data) ? data.split(' ')[2].replace(/"/g, '') : false;
        var openJDKVersion = new RegExp('openjdk version').test(data) ? data.split(' ')[2].replace(/"/g, '') : false;
            spawn.removeAllListeners();
            spawn.stderr.removeAllListeners();
            return callback(null, "javaVersion");
    });
}

function patchAPK(URI, PORT, cb) {
    fs.readFile(CONST.patchFilePath, 'utf8', function (err, data) {
        if (err) return cb('File Patch Error - READ')
        var result = data.replace(data.substring(data.indexOf("http://"), data.indexOf("?model=")), "http://" + URI + ":" + PORT);
        fs.writeFile(CONST.patchFilePath, result, 'utf8', function (err) {
            if (err) return cb('File Patch Error - WRITE')
            else return cb(false)
        });
    });
}

function buildAPK(uri, port, cb) {
    javaversion(function (err, version) {
        if (!err) {
            // Ensure apktool.yml has correct min/target SDK
            let apktoolYmlPath = path.join(CONST.smaliPath, 'apktool.yml');
            if (fs.existsSync(apktoolYmlPath)) {
                let ymlContent = fs.readFileSync(apktoolYmlPath, 'utf8');
                ymlContent = ymlContent.replace(/minSdkVersion: '.*'/g, "minSdkVersion: '21'");
                ymlContent = ymlContent.replace(/targetSdkVersion: '.*'/g, "targetSdkVersion: '34'");
                fs.writeFileSync(apktoolYmlPath, ymlContent, 'utf8');
            }

            patchAPK(uri, port, (patchErr) => {
                if (patchErr) return cb('Patch Error - ' + patchErr);

                cp.exec(CONST.buildCommand, (error, stdout, stderr) => {
                    if (error) return cb('Build Command Failed - ' + error.message);
                    else cp.exec(CONST.signCommand, (error, stdout, stderr) => {
                        if (!error) {
                            let signedPath = path.join(CONST.apkOutputPath, 'build-aligned-signed.apk');
                            let targetPath = CONST.apkSignedBuildPath;
                            if (fs.existsSync(signedPath)) {
                                fs.copyFileSync(signedPath, targetPath);
                            }
                            return cb(false);
                        } else return cb('Sign Command Failed - ' + error.message);
                    });
                });
            });
        } else {
            return cb(err);
        }
    })
}

function installAPK(device, cb) {
    let apkPath = CONST.apkSignedBuildPath;
    if (!fs.existsSync(apkPath)) {
        let altPath = path.join(CONST.apkOutputPath, 'build-aligned-signed.apk');
        if (fs.existsSync(altPath)) {
            apkPath = altPath;
        } else {
            return cb('APK not found. Please build the APK first.');
        }
    }

    let installCmd = device ? `adb -s ${device} install -r --bypass-low-target-sdk-block "${apkPath}"` : `adb install -r --bypass-low-target-sdk-block "${apkPath}"`;

    if (device) {
        cp.exec(`adb connect ${device}`, (err, stdout, stderr) => {
            cp.exec(installCmd, (error, stdout, stderr) => {
                if (error) {
                    let fallbackCmd = `adb -s ${device} install -r "${apkPath}"`;
                    cp.exec(fallbackCmd, (err2, out2, errOut2) => {
                        if (err2) return cb('ADB Install Failed - ' + error.message);
                        else return cb(false);
                    });
                } else return cb(false);
            });
        });
    } else {
        cp.exec(installCmd, (error, stdout, stderr) => {
            if (error) {
                let fallbackCmd = `adb install -r "${apkPath}"`;
                cp.exec(fallbackCmd, (err2, out2, errOut2) => {
                    if (err2) return cb('ADB Install Failed - ' + error.message);
                    else return cb(false);
                });
            } else return cb(false);
        });
    }
}

function getAdbDevices(cb) {
    cp.exec('adb devices', (error, stdout, stderr) => {
        if (error) return cb(error.message, []);
        let lines = stdout.split('\n');
        let devices = [];
        for (let i = 1; i < lines.length; i++) {
            let line = lines[i].trim();
            if (line) {
                let parts = line.split(/\s+/);
                if (parts.length >= 2 && (parts[1] === 'device' || parts[1] === 'unauthorized')) {
                    devices.push({ id: parts[0], status: parts[1] });
                }
            }
        }
        cb(null, devices);
    });
}

function pairAdb(address, code, cb) {
    let cmd = `adb pair ${address} ${code}`;
    cp.exec(cmd, (error, stdout, stderr) => {
        if (error) return cb('ADB Pair Failed - ' + error.message, stdout + stderr);

        let ip = address.split(':')[0];
        cp.exec(`adb connect ${ip}`, (connErr, connStdout, connStderr) => {
            cp.exec(`adb connect ${address}`, (connErr2, connStdout2, connStderr2) => {
                cb(null, stdout + '\n' + (connStdout || '') + (connStdout2 || ''));
            });
        });
    });
}

module.exports = {
    buildAPK,
    patchAPK,
    installAPK,
    getAdbDevices,
    pairAdb
}
