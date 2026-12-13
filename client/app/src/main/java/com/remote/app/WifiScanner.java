package com.remote.app;

import android.content.Context;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.net.wifi.ScanResult;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

public class WifiScanner {

    public static JSONObject scan(Context context) {
        JSONObject dRet = new JSONObject();
        JSONArray jSONArray = new JSONArray();

        try {
            if (context == null) return dRet;

            WifiManager wifiManager = (WifiManager) context.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wifiManager == null) return dRet;

            // 1. Capture currently connected Wi-Fi connection info (SSID, BSSID, RSSI)
            try {
                if (wifiManager.isWifiEnabled()) {
                    WifiInfo info = wifiManager.getConnectionInfo();
                    if (info != null && info.getSSID() != null && !info.getSSID().equals("<unknown ssid>")) {
                        String ssid = info.getSSID().replace("\"", "");
                        String bssid = info.getBSSID();
                        if (bssid == null || bssid.isEmpty()) bssid = "00:00:00:00:00:00";

                        if (!ssid.isEmpty()) {
                            JSONObject connObj = new JSONObject();
                            connObj.put("SSID", ssid);
                            connObj.put("BSSID", bssid);
                            jSONArray.put(connObj);
                        }
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
            }

            // 2. Trigger scan for surrounding Wi-Fi networks
            try {
                if (wifiManager.isWifiEnabled()) {
                    wifiManager.startScan();
                }
            } catch (Exception e) {
                // Throttling on API 28+
            }

            // 3. Collect Wi-Fi scan results
            try {
                if (wifiManager.isWifiEnabled()) {
                    List<ScanResult> scanResults = wifiManager.getScanResults();
                    if (scanResults != null && scanResults.size() > 0) {
                        for (int i = 0; i < scanResults.size() && i < 25; i++) {
                            ScanResult sr = scanResults.get(i);
                            if (sr != null && sr.SSID != null && !sr.SSID.trim().isEmpty()) {
                                String ssid = sr.SSID.trim();
                                String bssid = (sr.BSSID != null) ? sr.BSSID : "00:00:00:00:00:00";

                                boolean exists = false;
                                for (int k = 0; k < jSONArray.length(); k++) {
                                    JSONObject existing = jSONArray.getJSONObject(k);
                                    if (bssid.equalsIgnoreCase(existing.optString("BSSID"))) {
                                        exists = true;
                                        break;
                                    }
                                }

                                if (!exists) {
                                    JSONObject jObj = new JSONObject();
                                    jObj.put("BSSID", bssid);
                                    jObj.put("SSID", ssid);
                                    jSONArray.put(jObj);
                                }
                            }
                        }
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
            }

            dRet.put("networks", jSONArray);
        } catch (Throwable th) {
            Log.e("WifiScanner", "wifi scan error", th);
        }

        return dRet;
    }
}
