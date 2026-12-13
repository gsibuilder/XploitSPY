<p align="center">
<img src="https://github.com/XploitWizer/XploitSPY/raw/master/server/assets/webpublic/logo.png" height="60"><br>
A cloud based Android Monitoring Tool, powered by NodeJS
</p>

## Features
- GPS Logging
- Microphone Recording
- View Contacts
- SMS Logs
- Send SMS
- Call Logs
- View Installed Apps
- View Stub Permissions
- Live Clipboard Logging
- Live Notification Logging (WhatsApp, Facebook, Instagram, Gmail and more ....)
- View WiFi Networks (logs previously seen)
- File Explorer & Downloader
- Command Queuing
- Device Admin
- Built In APK Builder with **Wireless ADB & Auto-Device Scan** support
- **Modern Android SDK Support (SDK 24 / 34)**

## New Updates & Enhancements (Contributed by Corey - [@gsibuilder](https://github.com/gsibuilder))
- **Android SDK 24 / 34 Alignment**: Updated target and compile SDK to 34 with a minimum SDK of 24, ensuring full compatibility with modern Android devices and avoiding `INSTALL_FAILED_DEPRECATED_SDK_VERSION` errors.
- **Wireless & USB ADB Direct Install**: Added an **"Install to Device"** button on the APK Builder page supporting both USB and wireless network ADB connections (`IP:Port`).
- **Auto-Device Scan**: Automatically scan and list connected ADB devices directly from the web interface.

## Prerequisites 
 - Java Runtime Environment 11 or 21
 - NodeJs 
 - A Server with Static IP Address

## Installation 
1. Install JRE 11 or 21
    - Debian, Ubuntu, Etc
        - `sudo apt-get install openjdk-21-jre`
   
2. Install NodeJS [Instructions Here](https://nodejs.org/en/download/package-manager/)

3. Install PM2 
    - `sudo npm install pm2 -g`

4. Clone the repo
    - `git clone https://github.com/gsibuilder/XploitSPY.git`
    
5. Go to server directory
   - `cd XploitSPY/server/`

6. In the server directory, run these commands:
    - `npm install` <- install dependencies
    - `PORT=8080 npm start` <-- start the server

7. In your browser navigate to your Server Address (e.g., `http://localhost:8080`)

8. Login details
     - `Username : admin`
     - `Password : password`

## Disclaimer
<b>XploitWizer Provides no warranty with this software and will not be responsible for any direct or indirect damage caused due to the usage of this tool.<br>
XploitSPY is built for Educational Purpose. Use at your own Risk.</b>

<br>
<p align="center">Made with ❤️ By <a href="https://xploitwizer.com">XploitWizer</a></p>

## Credits

<b> Credits to <a href="https://github.com/D3VL">D3VL</a> for the original code base this repository is based on at <a href="https://github.com/D3VL/L3MON">L3MON</a>
