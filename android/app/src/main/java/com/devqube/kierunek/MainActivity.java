package com.devqube.kierunek;

import android.os.Bundle;

import com.devqube.kierunek.update.AppUpdatePlugin;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Lokalny plugin musi być zarejestrowany przed startem mostu.
        registerPlugin(GoalWidgetPlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        AppSplash.show(this);
        super.onCreate(savedInstanceState);
        RestoredLanguage.correct(this);
    }
}
