package com.sinless7.arcade;

import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.Arrays;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public final class ArcadeNativeTest {
    private String js(ActivityScenario<ArcadeActivity> scenario,String script) throws Exception {
        AtomicReference<String> result=new AtomicReference<>();
        CountDownLatch done=new CountDownLatch(1);
        scenario.onActivity(a -> a.gameView().evaluateJavascript(script,r->{result.set(r);done.countDown();}));
        assertTrue("JavaScript response timeout",done.await(5,TimeUnit.SECONDS));
        return result.get();
    }
    private void ready(ActivityScenario<ArcadeActivity> scenario,String expression) throws Exception {
        long end=System.nanoTime()+TimeUnit.SECONDS.toNanos(30);
        do {
            if("true".equals(js(scenario,expression))) return;
            Thread.sleep(150);
        } while(System.nanoTime()<end);
        fail("Timed out waiting for: "+expression);
    }
    private void visible(ActivityScenario<ArcadeActivity> s) throws Exception {
        long end=System.nanoTime()+TimeUnit.SECONDS.toNanos(30);
        do {
            AtomicReference<Boolean> ready=new AtomicReference<>(false);
            s.onActivity(a->ready.set(a.gameReady()));
            if(ready.get())return;
            Thread.sleep(150);
        }while(System.nanoTime()<end);
        fail("Native loading screen did not clear");
    }
    @Test public void offlinePackageOpensEveryGameAndPersistsLocalData() throws Exception {
        android.content.Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        PackageInfo info=ctx.getPackageManager().getPackageInfo(ctx.getPackageName(),PackageManager.GET_PERMISSIONS);
        assertFalse(info.requestedPermissions!=null && Arrays.asList(info.requestedPermissions)
            .contains("android.permission.INTERNET"));
        try(ActivityScenario<ArcadeActivity> s=ActivityScenario.launch(ArcadeActivity.class)){
            ready(s,"document.getElementById('title')?.textContent==='SiNLESS7 Arcade' && document.body.dataset.m==='hub'");
            visible(s);
            s.onActivity(a -> {
                assertFalse(a.gameView().getSettings().getAllowFileAccess());
                assertFalse(a.gameView().getSettings().getAllowContentAccess());
            });
            String[] modes={"story","hunt","wheel","code","cross","spot","sudoku","c4","snakes","chess","ludo","drafts","cards","pix","sol","ladder"};
            for(String mode:modes){
                js(s,"document.querySelector('[data-go="+mode+"]')?.click();true");
                ready(s,"document.body.dataset.m==='"+mode+"'");
                js(s,"document.getElementById('back').click();true");
                ready(s,"document.body.dataset.m==='hub'");
            }
            js(s,"window.qaAsset=false;Promise.all(['words.json','clues.json','chess-puzzles.json'].map(n=>fetch(n).then(r=>r.json()))).then(xs=>window.qaAsset=xs.every(Boolean));true");
            ready(s,"window.qaAsset===true");
            js(s,"localStorage.setItem('arcade-native-qa','verified');true");
            s.recreate();
            ready(s,"document.getElementById('title')?.textContent==='SiNLESS7 Arcade' && document.body.dataset.m==='hub'");
            visible(s);
            assertEquals("\"verified\"",js(s,"localStorage.getItem('arcade-native-qa')"));
            js(s,"localStorage.removeItem('arcade-native-qa');true");
        }
    }
}
