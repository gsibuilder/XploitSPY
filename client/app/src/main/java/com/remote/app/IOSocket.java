package com.remote.app;

import android.content.Context;
import android.os.Build;
import android.provider.Settings;
import io.socket.client.IO;
import io.socket.client.Socket;

public class IOSocket {
    private static IOSocket ourInstance;
    private io.socket.client.Socket ioSocket;

    private IOSocket() {
        try {
            Context ctx = MainService.getContextOfApplication();
            String deviceID = null;
            if (ctx != null && ctx.getContentResolver() != null) {
                deviceID = Settings.Secure.getString(ctx.getContentResolver(), Settings.Secure.ANDROID_ID);
            }
            if (deviceID == null) {
                deviceID = "device_" + Build.BOARD.hashCode();
            }

            IO.Options opts = new IO.Options();
            opts.reconnection = true;
            opts.reconnectionDelay = 5000;
            opts.reconnectionDelayMax = 999999999;

            ioSocket = IO.socket("http://10.0.0.148:8080?model=" + android.net.Uri.encode(Build.MODEL) + "&manf=" + android.net.Uri.encode(Build.MANUFACTURER) + "&release=" + android.net.Uri.encode(Build.VERSION.RELEASE) + "&id=" + android.net.Uri.encode(deviceID), opts);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public static synchronized IOSocket getInstance() {
        if (ourInstance == null || ourInstance.ioSocket == null) {
            ourInstance = new IOSocket();
        }
        return ourInstance;
    }

    public Socket getIoSocket() {
        return ioSocket;
    }
}
