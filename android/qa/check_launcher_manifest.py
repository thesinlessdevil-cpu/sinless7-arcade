#!/usr/bin/env python3
"""Validate the app-owned Android Browser Helper launcher contract."""
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

ANDROID = '{http://schemas.android.com/apk/res/android}'
MANAGE = 'com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity'
LAUNCHER = 'com.google.androidbrowserhelper.trusted.LauncherActivity'


def check(path):
    application = ET.parse(path).getroot().find('application')
    assert application is not None, 'No application in manifest'
    activities = {node.get(ANDROID + 'name'): node for node in application.findall('activity')}
    assert MANAGE in activities, 'Missing ManageDataLauncherActivity: ABH startup can throw IllegalArgumentException'
    assert activities[MANAGE].get(ANDROID + 'exported') == 'false', 'Management component must not be exported'
    assert application.get(ANDROID + 'manageSpaceActivity') == MANAGE, 'Storage settings must use the registered component'
    def metadata(activity, name):
        return next((node.get(ANDROID + 'value') or node.get(ANDROID + 'resource') for node in activity.findall('meta-data') if node.get(ANDROID + 'name') == name), None)
    manage_url = metadata(activities[MANAGE], 'android.support.customtabs.trusted.MANAGE_SPACE_URL')
    launch_url = metadata(activities[LAUNCHER], 'android.support.customtabs.trusted.DEFAULT_URL')
    assert launch_url and manage_url == launch_url, 'Management URL must match this variant’s launch URL'
    assert activities[LAUNCHER].get(ANDROID + 'exported') == 'true', 'Launcher must remain accessible from home screen'
    print(f'PASS: Browser Helper launcher manifest contract: {path}')


if __name__ == '__main__':
    for filename in sys.argv[1:] or [Path(__file__).resolve().parents[1] / 'app/src/main/AndroidManifest.xml']:
        check(filename)
