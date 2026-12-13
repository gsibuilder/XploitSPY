const
    express = require('express'),
    routes = express.Router(),
    cookieParser = require('cookie-parser'),
    bodyParser = require('body-parser'),
    fetch = require('node-fetch'),
    asyncHandler = require('express-async-handler'),
    crypto = require('crypto');

let CONST = global.CONST;
let db = global.db;
let logManager = global.logManager;
let app = global.app;
let clientManager = global.clientManager;
let apkBuilder = global.apkBuilder;

app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

function isAllowed(req, res, next) {
    let cookies = req.cookies;
    let loginToken = db.maindb.get('admin.loginToken').value();
    if ('loginToken' in cookies && cookies.loginToken === loginToken) {
        let isAccepted = (cookies.disclaimerAccepted === 'true') || (db.maindb.get('admin.disclaimerAccepted').value() === true);
        if (!isAccepted && req.path !== '/disclaimer' && req.path !== '/disclaimer/accept' && req.path !== '/disclaimer/deny') {
            return res.redirect('/disclaimer');
        }
        next();
    } else {
        res.clearCookie('loginToken').clearCookie('disclaimerAccepted').redirect('/login');
    }
}

routes.get('/dl', (req, res) => {
    res.redirect('/build-aligned-signed.apk');
});

routes.get('/', (req, res) => {
    res.render('welcome');
});

routes.get('/login', (req, res) => {
    res.render('login');
});

routes.get('/disclaimer', isAllowed, (req, res) => {
    res.render('disclaimer');
});

routes.post('/disclaimer/accept', isAllowed, (req, res) => {
    db.maindb.get('admin').assign({ disclaimerAccepted: true }).write();
    res.cookie('disclaimerAccepted', 'true').redirect('/panel');
});

routes.get('/disclaimer/deny', (req, res) => {
    db.maindb.get('admin').assign({ loginToken: '', disclaimerAccepted: false }).write();
    res.clearCookie('loginToken').clearCookie('disclaimerAccepted').redirect('/login?e=disclaimerDenied');
});

routes.get('/panel', isAllowed, (req, res) => {
    res.render('index', {
        clientsOnline: clientManager.getClientListOnline(),
        clientsOffline: clientManager.getClientListOffline()
    });
});

routes.post('/login', asyncHandler(async(req, res) => {
    if ('username' in req.body) {
        if ('password' in req.body) {
            let rUsername = db.maindb.get('admin.username').value();
            let rPassword = db.maindb.get('admin.password').value();
            let passwordMD5 = crypto.createHash('md5').update(req.body.password.toString()).digest("hex");
            if (req.body.username.toString() === rUsername && passwordMD5 === rPassword) {
                let loginToken = crypto.createHash('md5').update((Math.random()).toString() + (new Date()).toString()).digest("hex");
                db.maindb.get('admin').assign({ loginToken, disclaimerAccepted: false }).write();
                res.clearCookie('disclaimerAccepted').cookie('loginToken', loginToken).redirect('/disclaimer');
            } else return res.redirect('/login?e=badLogin');
        } else return res.redirect('/login?e=missingPassword');
    } else return res.redirect('/login?e=missingUsername');
}));

routes.get('/logout', (req, res) => {
    db.maindb.get('admin').assign({ loginToken: '', disclaimerAccepted: false }).write();
    res.clearCookie('loginToken').clearCookie('disclaimerAccepted').redirect('/login');
});

routes.get('/builder', isAllowed, (req, res) => {
    res.render('builder', {
        myPort: process.env.PORT || CONST.web_port
    });
});

routes.post('/builder', isAllowed, (req, res) => {
    let uri = req.query.uri;
    let port = req.query.port;
    if ((uri !== undefined) && (port !== undefined)) {
        apkBuilder.buildAPK(uri, port, (error) => {
            if (!error) {
                logManager.log(CONST.logTypes.success, "Build Succeded!");
                res.json({ error: false });
            } else {
                logManager.log(CONST.logTypes.error, "Build Failed - " + error);
                res.json({ error });
            }
        });
    } else {
        logManager.log(CONST.logTypes.error, "Build Failed - Missing URI/Port");
        res.json({ error: "Missing URI or Port" });
    }
});

routes.get('/builder/devices', isAllowed, (req, res) => {
    apkBuilder.getAdbDevices((err, devices) => {
        if (err) res.json({ error: err, devices: [] });
        else res.json({ error: false, devices });
    });
});

routes.post('/builder/pair', isAllowed, (req, res) => {
    let address = req.body.address;
    let code = req.body.code;
    if (address && code) {
        apkBuilder.pairAdb(address, code, (err, output) => {
            if (err) res.json({ error: err, output });
            else res.json({ error: false, output });
        });
    } else {
        res.json({ error: "Missing pairing address or code" });
    }
});

routes.post('/builder/install', isAllowed, (req, res) => {
    let device = req.body.device;
    apkBuilder.installAPK(device, (error) => {
        if (!error) {
            logManager.log(CONST.logTypes.success, "APK Installed on Device Successfully!");
            res.json({ error: false });
        } else {
            logManager.log(CONST.logTypes.error, "Install Failed - " + error);
            res.json({ error });
        }
    });
});

routes.get('/logs', isAllowed, (req, res) => {
    let logs = db.maindb.get('admin.logs').value();
    res.render('logs', {
        logs
    });
});

routes.post('/changepass', isAllowed, (req, res) => {
    let pass = req.query.pass;
    let passwordMD5 = crypto.createHash('md5').update(pass).digest("hex");
    db.maindb.get('admin').assign({ password: passwordMD5 }).write();
    logManager.log(CONST.logTypes.alert, "Password Changed to -> " + pass);
    res.json({ error: false });
});

routes.get('/manage/:deviceid/:page', isAllowed, (req, res) => {
    let filterVal = req.query.filter || '';
    let pageData = clientManager.getClientDataByPage(req.params.deviceid, req.params.page, filterVal);
    if (pageData) res.render('deviceManager', {
        page: req.params.page,
        deviceID: req.params.deviceid,
        baseURL: '/manage/' + req.params.deviceid,
        filter: filterVal,
        pageData
    });
    else res.render('deviceManager', {
        page: 'notFound',
        deviceID: req.params.deviceid,
        baseURL: '/manage/' + req.params.deviceid,
        filter: ''
    });
});

routes.post('/manage/:deviceid/:commandID', isAllowed, (req, res) => {
    clientManager.sendCommand(req.params.deviceid, req.params.commandID, req.query, (error, message) => {
        if (!error) res.json({ error: false, message });
        else res.json({ error });
    });
});

module.exports = routes;
